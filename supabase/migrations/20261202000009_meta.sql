-- =====================================================================
-- Meta Conversions API: fila de eventos, investimento por campanha, ROAS
-- Envio feito pela Edge Function `meta-capi` (chamada pelo pg_cron).
-- =====================================================================

create table public.meta_events_queue (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  event_name text not null check (event_name in ('Lead', 'InitiateCheckout', 'Purchase')),
  event_id text not null unique,            -- deduplicação (mesmo id do Pixel, se houver)
  event_time timestamptz not null default now(),
  order_id uuid references public.orders (id) on delete cascade,
  customer_id uuid references public.customers (id) on delete cascade,
  value_cents bigint,
  status text not null default 'pending' check (status in ('pending', 'sent', 'failed', 'skipped')),
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  last_error text,
  response jsonb,
  request jsonb,                             -- payload enviado (com hashes, nunca dados em claro)
  test_mode boolean not null default false,
  sent_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index meta_events_pending_idx on public.meta_events_queue (next_attempt_at) where status = 'pending';
create index meta_events_store_created_idx on public.meta_events_queue (store_id, created_at desc);
create trigger trg_meta_events_updated before update on public.meta_events_queue
  for each row execute function public.set_updated_at();

create table public.campaign_spend (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  campaign_id text,
  campaign_name text not null,
  month date not null check (extract(day from month) = 1),
  amount_cents bigint not null check (amount_cents >= 0),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, campaign_name, month)
);
create trigger trg_campaign_spend_updated before update on public.campaign_spend
  for each row execute function public.set_updated_at();

-- ---------- gatilhos de enfileiramento ----------
create or replace function public.enqueue_meta_lead()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.origin in ('meta_ads', 'click_to_whatsapp')
     and coalesce((select meta_enabled from public.settings where store_id = new.store_id), true) then
    insert into public.meta_events_queue (store_id, event_name, event_id, event_time, customer_id, is_demo)
    values (new.store_id, 'Lead', 'lead_' || new.id::text, new.created_at, new.id, new.is_demo)
    on conflict (event_id) do nothing;
  end if;
  return new;
end;
$$;
create trigger trg_enqueue_meta_lead after insert on public.customers
  for each row execute function public.enqueue_meta_lead();

create or replace function public.enqueue_meta_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_settings public.settings;
begin
  select * into v_settings from public.settings where store_id = new.store_id;
  if not coalesce(v_settings.meta_enabled, true) then return new; end if;

  -- Purchase: quando o pedido é pago (valor real, sem frete)
  if new.paid_at is not null and (tg_op = 'INSERT' or old.paid_at is null) and new.customer_id is not null then
    insert into public.meta_events_queue (store_id, event_name, event_id, event_time, order_id, customer_id, value_cents, is_demo)
    values (new.store_id, 'Purchase', 'purchase_' || new.id::text, new.paid_at, new.id, new.customer_id,
            new.subtotal_cents - new.discount_cents, new.is_demo)
    on conflict (event_id) do nothing;
  end if;

  -- InitiateCheckout (opcional): pedido do WhatsApp saiu do rascunho
  if coalesce(v_settings.meta_send_initiate_checkout, false) and new.channel = 'whatsapp'
     and new.status = 'aguardando_pagamento' and (tg_op = 'INSERT' or old.status = 'rascunho') and new.customer_id is not null then
    insert into public.meta_events_queue (store_id, event_name, event_id, event_time, order_id, customer_id, value_cents, is_demo)
    values (new.store_id, 'InitiateCheckout', 'ic_' || new.id::text, now(), new.id, new.customer_id,
            new.subtotal_cents - new.discount_cents, new.is_demo)
    on conflict (event_id) do nothing;
  end if;

  -- Pedido cancelado antes do envio: evento pendente não é mais enviado
  if new.status = 'cancelado' and tg_op = 'UPDATE' and old.status <> 'cancelado' then
    update public.meta_events_queue set status = 'skipped', last_error = 'Pedido cancelado'
     where order_id = new.id and status = 'pending';
  end if;
  return new;
end;
$$;
create trigger trg_enqueue_meta_order after insert or update of status, paid_at on public.orders
  for each row execute function public.enqueue_meta_order();

-- Reprocessar manualmente (tela de Marketing)
create or replace function public.retry_meta_event(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_role('admin', 'gerente');
  update public.meta_events_queue set status = 'pending', next_attempt_at = now(), last_error = null
   where id = p_id and store_id = public.auth_store() and status in ('failed', 'skipped');
end;
$$;

-- ---------- resumo de marketing por campanha ----------
create or replace function public.marketing_summary(p_store uuid, p_from date, p_to date)
returns table (
  campaign text, leads bigint, buyers bigint, orders bigint, revenue_cents bigint, spend_cents bigint,
  cost_per_sale_cents bigint, roas numeric, lead_to_purchase_pct numeric
)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_start timestamptz := (p_from::timestamp at time zone 'America/Sao_Paulo');
  v_end timestamptz := ((p_to + 1)::timestamp at time zone 'America/Sao_Paulo');
begin
  perform public.require_role('admin', 'gerente');
  if p_store is distinct from public.auth_store() then raise exception 'Acesso negado' using errcode = '42501'; end if;
  return query
  with first_attr as (
    select distinct on (a.customer_id) a.customer_id,
           coalesce(nullif(a.campaign_name, ''), nullif(a.utm_campaign, ''), 'Sem campanha') as campaign
      from public.attribution a
     where a.store_id = p_store and a.customer_id is not null
     order by a.customer_id, a.created_at
  ),
  leads as (
    select coalesce(fa.campaign, 'Sem campanha') as campaign, count(*) as n
      from public.customers c
      left join first_attr fa on fa.customer_id = c.id
     where c.store_id = p_store and c.origin in ('meta_ads', 'click_to_whatsapp')
       and c.created_at >= v_start and c.created_at < v_end
     group by 1
  ),
  sales as (
    select coalesce(nullif(a.campaign_name, ''), nullif(a.utm_campaign, ''), fa.campaign, 'Sem campanha') as campaign,
           count(distinct o.customer_id) as buyers, count(*) as orders,
           sum(o.subtotal_cents - o.discount_cents)::bigint as revenue
      from public.orders o
      left join public.attribution a on a.id = o.attribution_id
      left join first_attr fa on fa.customer_id = o.customer_id
     where o.store_id = p_store and o.paid_at >= v_start and o.paid_at < v_end and o.status <> 'cancelado'
       and (o.origin in ('meta_ads', 'click_to_whatsapp') or o.attribution_id is not null)
     group by 1
  ),
  spend as (
    select s.campaign_name as campaign, sum(s.amount_cents)::bigint as v
      from public.campaign_spend s
     where s.store_id = p_store and s.month between date_trunc('month', p_from)::date and date_trunc('month', p_to)::date
     group by 1
  ),
  names as (select l.campaign from leads l union select s.campaign from sales s union select sp.campaign from spend sp)
  select n.campaign,
         coalesce(l.n, 0)::bigint, coalesce(s.buyers, 0)::bigint, coalesce(s.orders, 0)::bigint,
         coalesce(s.revenue, 0)::bigint, coalesce(sp.v, 0)::bigint,
         case when coalesce(s.orders, 0) > 0 and sp.v is not null then (sp.v / s.orders)::bigint end,
         case when coalesce(sp.v, 0) > 0 then round(coalesce(s.revenue, 0)::numeric / sp.v, 2) end,
         case when coalesce(l.n, 0) > 0 then round(coalesce(s.buyers, 0) * 100.0 / l.n, 1) end
    from names n
    left join leads l on l.campaign = n.campaign
    left join sales s on s.campaign = n.campaign
    left join spend sp on sp.campaign = n.campaign
   order by 5 desc nulls last;
end;
$$;

create or replace function public.leads_per_day(p_store uuid, p_from date, p_to date)
returns table (day date, leads bigint, buyers bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
begin
  perform public.require_role('admin', 'gerente');
  if p_store is distinct from public.auth_store() then raise exception 'Acesso negado' using errcode = '42501'; end if;
  return query
  select d::date,
         (select count(*) from public.customers c where c.store_id = p_store and c.origin in ('meta_ads', 'click_to_whatsapp')
            and public.sp_date(c.created_at) = d::date),
         (select count(distinct o.customer_id) from public.orders o where o.store_id = p_store
            and o.origin in ('meta_ads', 'click_to_whatsapp') and o.status <> 'cancelado' and public.sp_date(o.paid_at) = d::date)
    from generate_series(p_from, p_to, interval '1 day') d;
end;
$$;

-- ---------- RLS ----------
alter table public.meta_events_queue enable row level security;
alter table public.campaign_spend enable row level security;

create policy meta_events_select on public.meta_events_queue for select to authenticated
  using (store_id = (select public.auth_store()) and (select public.is_manager()));
create policy campaign_spend_select on public.campaign_spend for select to authenticated
  using (store_id = (select public.auth_store()) and (select public.is_manager()));
create policy campaign_spend_write on public.campaign_spend for all to authenticated
  using (store_id = (select public.auth_store()) and (select public.is_manager()))
  with check (store_id = (select public.auth_store()) and (select public.is_manager()));
