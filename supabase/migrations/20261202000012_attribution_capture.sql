-- =====================================================================
-- Captura de origem: referral do Click-to-WhatsApp (webhook) e links rastreados
-- =====================================================================

-- Código curto para links rastreados (/w/...) que caem no WhatsApp com "#CÓDIGO"
alter table public.attribution add column code text;
create unique index attribution_code_uq on public.attribution (code) where code is not null;

-- Referral recebido do webhook de mensagens do WhatsApp (referral.ctwa_clid)
create table public.ctwa_referrals (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  phone_e164 text not null,
  ctwa_clid text not null,
  source_id text,        -- id do anúncio
  source_type text,
  source_url text,
  headline text,
  body text,
  customer_id uuid references public.customers (id) on delete set null,
  attribution_id uuid references public.attribution (id) on delete set null,
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, ctwa_clid)
);
create index ctwa_referrals_phone_idx on public.ctwa_referrals (store_id, phone_e164, created_at desc);
create trigger trg_ctwa_referrals_updated before update on public.ctwa_referrals
  for each row execute function public.set_updated_at();
alter table public.ctwa_referrals enable row level security;
create policy ctwa_referrals_select on public.ctwa_referrals for select to authenticated
  using (store_id = (select public.auth_store()) and (select public.is_manager()));

-- Cache do dataset do WhatsApp (POST /{WABA_ID}/dataset)
alter table public.settings add column meta_dataset_id text;

-- Vincula um referral (ou o último do telefone, até 7 dias) a uma cliente e cria a atribuição
create or replace function public.link_ctwa_referral(p_customer uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_c public.customers;
  v_r public.ctwa_referrals;
  v_attr uuid;
begin
  select * into v_c from public.customers where id = p_customer;
  if v_c.id is null or v_c.whatsapp is null then return null; end if;
  select * into v_r from public.ctwa_referrals
   where store_id = v_c.store_id and phone_e164 = v_c.whatsapp and customer_id is null
     and created_at >= now() - interval '7 days'
   order by created_at desc limit 1;
  if v_r.id is null then return null; end if;
  insert into public.attribution (store_id, customer_id, source, ctwa_clid, ad_id, ad_name, landing_url, utm_source, utm_medium)
  values (v_c.store_id, v_c.id, 'click_to_whatsapp', v_r.ctwa_clid, v_r.source_id, v_r.headline, v_r.source_url, 'facebook', 'ctwa')
  returning id into v_attr;
  update public.ctwa_referrals set customer_id = v_c.id, attribution_id = v_attr where id = v_r.id;
  if v_c.origin in ('organico', 'outro') then
    update public.customers set origin = 'click_to_whatsapp' where id = v_c.id;
  end if;
  return v_attr;
end;
$$;

create or replace function public.auto_link_ctwa()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.link_ctwa_referral(new.id);
  return new;
end;
$$;
-- roda antes do gatilho do Lead (ordem alfabética: trg_a… < trg_enqueue…)
create trigger trg_a_link_ctwa after insert on public.customers
  for each row execute function public.auto_link_ctwa();

-- Ao chegar um referral de telefone já cadastrado, vincula na hora
create or replace function public.referral_to_existing_customer()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_cust uuid;
begin
  select id into v_cust from public.customers where store_id = new.store_id and whatsapp = new.phone_e164 limit 1;
  if v_cust is not null then perform public.link_ctwa_referral(v_cust); end if;
  return new;
end;
$$;
create trigger trg_referral_existing after insert on public.ctwa_referrals
  for each row execute function public.referral_to_existing_customer();

-- Vincula um código de link rastreado (#AB12CD) à cliente
create or replace function public.claim_attribution_code(p_customer uuid, p_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare v_store uuid := public.auth_store(); v_a public.attribution;
begin
  perform public.require_role('admin', 'gerente', 'vendedora', 'caixa');
  select * into v_a from public.attribution where store_id = v_store and code = upper(trim(both '#' from p_code)) and customer_id is null;
  if v_a.id is null then return false; end if;
  update public.attribution set customer_id = p_customer where id = v_a.id;
  update public.customers set origin = case when v_a.ctwa_clid is not null then 'click_to_whatsapp' else 'meta_ads' end
   where id = p_customer and origin in ('organico', 'outro', 'instagram');
  return true;
end;
$$;

-- Lead também quando a origem passa a ser anúncio depois do cadastro (ex.: referral chegou depois)
create or replace function public.enqueue_meta_lead_on_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.origin in ('meta_ads', 'click_to_whatsapp') and old.origin not in ('meta_ads', 'click_to_whatsapp') then
    insert into public.meta_events_queue (store_id, event_name, event_id, event_time, customer_id, is_demo)
    values (new.store_id, 'Lead', 'lead_' || new.id::text, now(), new.id, new.is_demo)
    on conflict (event_id) do nothing;
  end if;
  return new;
end;
$$;
create trigger trg_enqueue_meta_lead_upd after update of origin on public.customers
  for each row execute function public.enqueue_meta_lead_on_update();
