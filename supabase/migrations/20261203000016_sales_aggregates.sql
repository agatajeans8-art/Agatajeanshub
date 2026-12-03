-- =====================================================================
-- Agregados diários de vendas (fuso SP). Mantidos por trigger: quando um
-- pedido é pago/cancelado/alterado após o pagamento, o DIA afetado é
-- recalculado (delete + insert do dia, sob advisory lock).
-- KPIs, séries, top produtos, quebras, ranking e as views de estoque
-- passam a ler daqui em vez de varrer orders/order_items.
-- Custo/margem NÃO ficam aqui (vendedora pode ler as próprias linhas).
-- =====================================================================

create table public.sales_daily (
  store_id uuid not null references public.stores (id) on delete cascade,
  day date not null,
  channel public.order_channel not null,
  seller_key uuid not null, -- seller_id ou 00000000-… quando sem vendedora
  orders integer not null default 0,
  revenue_cents bigint not null default 0, -- subtotal − desconto (sem frete)
  discount_cents bigint not null default 0,
  pieces integer not null default 0,
  shipping_cents bigint not null default 0,
  commission_cents bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (store_id, day, channel, seller_key)
);
create index sales_daily_store_day_idx on public.sales_daily (store_id, day);
create index sales_daily_seller_idx on public.sales_daily (seller_key, day);

create table public.sales_daily_items (
  store_id uuid not null references public.stores (id) on delete cascade,
  day date not null,
  channel public.order_channel not null,
  seller_key uuid not null,
  product_id uuid not null,
  variant_id uuid not null,
  color text not null,
  size text not null,
  qty integer not null default 0,
  gross_cents bigint not null default 0,
  net_cents bigint not null default 0, -- desconto do pedido rateado
  order_lines integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (store_id, day, channel, seller_key, variant_id)
);
create index sales_daily_items_store_day_idx on public.sales_daily_items (store_id, day);
create index sales_daily_items_product_idx on public.sales_daily_items (product_id, day);
create index sales_daily_items_variant_idx on public.sales_daily_items (variant_id, day);

create or replace function public.seller_key(p uuid)
returns uuid
language sql
immutable
as $$ select coalesce(p, '00000000-0000-0000-0000-000000000000'::uuid) $$;

-- Recalcula um dia inteiro da loja
create or replace function public.refresh_sales_day(p_store uuid, p_day date)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_start timestamptz := (p_day::timestamp at time zone 'America/Sao_Paulo');
  v_end timestamptz := ((p_day + 1)::timestamp at time zone 'America/Sao_Paulo');
begin
  perform pg_advisory_xact_lock(hashtext(p_store::text || p_day::text));
  delete from public.sales_daily where store_id = p_store and day = p_day;
  delete from public.sales_daily_items where store_id = p_store and day = p_day;

  insert into public.sales_daily (store_id, day, channel, seller_key, orders, revenue_cents, discount_cents, pieces, shipping_cents, commission_cents)
  select o.store_id, p_day, o.channel, public.seller_key(o.seller_id), count(*), sum(o.subtotal_cents - o.discount_cents),
         sum(o.discount_cents), sum(o.items_count), sum(o.shipping_cents), sum(o.commission_cents)
    from public.orders o
   where o.store_id = p_store and o.paid_at >= v_start and o.paid_at < v_end and o.status <> 'cancelado'
   group by o.store_id, o.channel, public.seller_key(o.seller_id);

  insert into public.sales_daily_items (store_id, day, channel, seller_key, product_id, variant_id, color, size, qty, gross_cents, net_cents, order_lines)
  select o.store_id, p_day, o.channel, public.seller_key(o.seller_id), oi.product_id, oi.variant_id, min(oi.color), min(oi.size),
         sum(oi.qty), sum(oi.total_cents),
         sum(round(oi.total_cents * case when o.subtotal_cents > 0 then (o.subtotal_cents - o.discount_cents)::numeric / o.subtotal_cents else 1 end))::bigint,
         count(*)
    from public.orders o
    join public.order_items oi on oi.order_id = o.id
   where o.store_id = p_store and o.paid_at >= v_start and o.paid_at < v_end and o.status <> 'cancelado'
   group by o.store_id, o.channel, public.seller_key(o.seller_id), oi.product_id, oi.variant_id;
end;
$$;

create or replace function public.trg_sales_aggregates()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and old.paid_at is not null
     and (new.paid_at is distinct from old.paid_at or new.status is distinct from old.status
          or new.subtotal_cents is distinct from old.subtotal_cents or new.discount_cents is distinct from old.discount_cents
          or new.shipping_cents is distinct from old.shipping_cents or new.commission_cents is distinct from old.commission_cents
          or new.items_count is distinct from old.items_count or new.seller_id is distinct from old.seller_id
          or new.channel is distinct from old.channel) then
    perform public.refresh_sales_day(old.store_id, public.sp_date(old.paid_at));
  end if;
  if new.paid_at is not null
     and (tg_op = 'INSERT' or old.paid_at is null or public.sp_date(old.paid_at) <> public.sp_date(new.paid_at)
          or new.status is distinct from old.status or new.subtotal_cents is distinct from old.subtotal_cents
          or new.discount_cents is distinct from old.discount_cents or new.shipping_cents is distinct from old.shipping_cents
          or new.commission_cents is distinct from old.commission_cents or new.items_count is distinct from old.items_count
          or new.seller_id is distinct from old.seller_id or new.channel is distinct from old.channel) then
    perform public.refresh_sales_day(new.store_id, public.sp_date(new.paid_at));
  end if;
  return null;
end;
$$;
create trigger trg_orders_sales_aggregates
  after insert or update on public.orders
  for each row execute function public.trg_sales_aggregates();

-- exclusão de pedidos pagos (ex.: limpeza do demo) também recalcula o dia
create or replace function public.trg_sales_aggregates_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.paid_at is not null then
    perform public.refresh_sales_day(old.store_id, public.sp_date(old.paid_at));
  end if;
  return null;
end;
$$;
create trigger trg_orders_sales_aggregates_delete
  after delete on public.orders
  for each row execute function public.trg_sales_aggregates_delete();

-- Recalcula tudo (manutenção / backfill)
create or replace function public.rebuild_sales_aggregates(p_store uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare d date; n int := 0;
begin
  for d in select distinct public.sp_date(paid_at) from public.orders where store_id = p_store and paid_at is not null loop
    perform public.refresh_sales_day(p_store, d);
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke execute on function public.rebuild_sales_aggregates(uuid) from public, anon, authenticated;
revoke execute on function public.refresh_sales_day(uuid, date) from public, anon, authenticated;

-- RLS: gestão vê tudo; vendedora só as próprias linhas
alter table public.sales_daily enable row level security;
alter table public.sales_daily_items enable row level security;
create policy sales_daily_select on public.sales_daily for select to authenticated
  using (store_id = (select public.auth_store()) and ((select public.has_role('admin', 'gerente')) or seller_key = (select auth.uid())));
create policy sales_daily_items_select on public.sales_daily_items for select to authenticated
  using (store_id = (select public.auth_store()) and ((select public.has_role('admin', 'gerente', 'estoque')) or seller_key = (select auth.uid())));
grant select on public.sales_daily, public.sales_daily_items to authenticated, service_role;

-- backfill do que já existe
do $$
declare s uuid;
begin
  for s in select id from public.stores loop
    perform public.rebuild_sales_aggregates(s);
  end loop;
end $$;

-- =====================================================================
-- Views reescritas sobre os agregados
-- =====================================================================
create or replace view public.v_sales_daily
with (security_invoker = true)
as
select store_id, day, channel, nullif(seller_key, '00000000-0000-0000-0000-000000000000'::uuid) as seller_id,
       orders, revenue_cents, pieces, shipping_cents, commission_cents
  from public.sales_daily;

create or replace view public.v_product_performance
with (security_invoker = true)
as
with sales as (
  select i.product_id,
         sum(i.qty) filter (where i.day > public.sp_today() - 30)::int as qty_30d,
         sum(i.qty) filter (where i.day > public.sp_today() - 90)::int as qty_90d,
         sum(i.net_cents) filter (where i.day > public.sp_today() - 90)::bigint as revenue_90d,
         max(i.day) as last_sale_day
    from public.sales_daily_items i
   group by i.product_id
),
stock as (
  select v.product_id, sum(b.on_hand)::int as on_hand, sum(b.reserved)::int as reserved, sum(b.available)::int as available
    from public.product_variants v
    join public.stock_balances b on b.variant_id = v.id
   group by v.product_id
)
select p.store_id, p.id as product_id, p.ref, p.name, p.category_id, p.collection_id, p.cover_image_url, p.active,
       p.min_stock, p.created_at,
       coalesce(st.on_hand, 0) as on_hand, coalesce(st.reserved, 0) as reserved, coalesce(st.available, 0) as available,
       coalesce(s.qty_30d, 0) as qty_30d, coalesce(s.qty_90d, 0) as qty_90d, coalesce(s.revenue_90d, 0) as revenue_90d,
       (s.last_sale_day::timestamp at time zone 'America/Sao_Paulo') as last_sale_at,
       coalesce(public.sp_today() - s.last_sale_day, public.sp_today() - public.sp_date(p.created_at)) as days_since_last_sale,
       round(coalesce(s.qty_30d, 0) / 30.0, 2) as avg_daily_30d,
       case when coalesce(s.qty_30d, 0) > 0 then round(coalesce(st.available, 0) / (s.qty_30d / 30.0), 1) end as coverage_days,
       round(coalesce(s.qty_90d, 0)::numeric / greatest(coalesce(st.on_hand, 0), 1), 2) as turnover_90d
  from public.products p
  left join sales s on s.product_id = p.id
  left join stock st on st.product_id = p.id;

create or replace view public.v_stock_alerts
with (security_invoker = true)
as
with sales as (
  select i.variant_id, sum(i.qty)::numeric as qty_30d
    from public.sales_daily_items i
   where i.day > public.sp_today() - 30
   group by i.variant_id
)
select v.store_id, v.id as variant_id, v.product_id, p.ref, p.name, p.cover_image_url, v.color, v.size, v.sku,
       b.on_hand, b.reserved, b.available,
       greatest(v.min_stock, 0) as min_stock,
       round(coalesce(s.qty_30d, 0) / 30.0, 2) as avg_daily,
       case when coalesce(s.qty_30d, 0) > 0 then round(b.available / (s.qty_30d / 30.0), 1) end as coverage_days,
       case
         when b.available <= 0 then 'esgotado'
         when b.available <= v.min_stock then 'critico'
         when s.qty_30d > 0 and b.available / (s.qty_30d / 30.0) < coalesce(st.coverage_alert_days, 15) then 'cobertura'
         else 'ok' end as level,
       greatest(0, ceil(coalesce(s.qty_30d, 0) + v.min_stock - b.available))::int as suggested_qty
  from public.product_variants v
  join public.products p on p.id = v.product_id
  join public.stock_balances b on b.variant_id = v.id
  left join sales s on s.variant_id = v.id
  left join public.settings st on st.store_id = v.store_id
 where v.active and p.active
   and (b.available <= v.min_stock
        or b.available <= 0
        or (s.qty_30d > 0 and b.available / (s.qty_30d / 30.0) < coalesce(st.coverage_alert_days, 15)));

create or replace view public.v_abc_curve
with (security_invoker = true)
as
with r as (
  select i.store_id, i.product_id, sum(i.net_cents)::bigint as revenue, sum(i.qty)::bigint as qty
    from public.sales_daily_items i
   where i.day > public.sp_today() - 90
   group by i.store_id, i.product_id
),
c as (
  select r.*, sum(revenue) over (partition by store_id) as total,
         sum(revenue) over (partition by store_id order by revenue desc, product_id rows unbounded preceding) as cum
    from r
)
select c.store_id, c.product_id, p.ref, p.name, p.cover_image_url, c.revenue as revenue_cents, c.qty,
       round(c.revenue * 100.0 / nullif(c.total, 0), 2) as share_pct,
       round(c.cum * 100.0 / nullif(c.total, 0), 2) as cum_pct,
       case when c.cum - c.revenue < c.total * 0.8 then 'A'
            when c.cum - c.revenue < c.total * 0.95 then 'B'
            else 'C' end as abc_class
  from c join public.products p on p.id = c.product_id;

-- =====================================================================
-- Funções de KPI lendo dos agregados
-- =====================================================================
create or replace function public.kpi_period(
  p_store uuid, p_from date, p_to date,
  p_seller uuid default null, p_channel public.order_channel default null,
  p_category uuid default null, p_collection uuid default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_seller uuid := public.kpi_scope(p_store, p_seller);
  v_item_filter boolean := p_category is not null or p_collection is not null;
  v_is_admin boolean := public.has_role('admin');
  v_start timestamptz := (p_from::timestamp at time zone 'America/Sao_Paulo');
  v_end timestamptz := ((p_to + 1)::timestamp at time zone 'America/Sao_Paulo');
  a record;
  v_new int; v_recur int; v_active int; v_canc int; v_canc_v bigint; v_cost bigint := 0;
begin
  if not v_item_filter then
    -- caminho rápido: agregados diários
    select coalesce(sum(orders), 0)::int as orders, coalesce(sum(revenue_cents), 0)::bigint as revenue,
           coalesce(sum(pieces), 0)::int as pieces, coalesce(sum(shipping_cents), 0)::bigint as shipping,
           coalesce(sum(commission_cents), 0)::bigint as commission
      into a
      from public.sales_daily d
     where d.store_id = p_store and d.day between p_from and p_to
       and (v_seller is null or d.seller_key = v_seller)
       and (p_channel is null or d.channel = p_channel);
  else
    -- filtro por categoria/coleção: itens agregados + contagem de pedidos no detalhe
    select coalesce(sum(i.net_cents), 0)::bigint as revenue, coalesce(sum(i.qty), 0)::int as pieces
      into a
      from public.sales_daily_items i join public.products p on p.id = i.product_id
     where i.store_id = p_store and i.day between p_from and p_to
       and (v_seller is null or i.seller_key = v_seller)
       and (p_channel is null or i.channel = p_channel)
       and (p_category is null or p.category_id = p_category)
       and (p_collection is null or p.collection_id = p_collection);
  end if;

  -- pedidos do período (para clientes, cancelamentos, margem e — com filtro — contagem)
  create temp table if not exists _kpi_ord (id uuid primary key, customer_id uuid, paid_at timestamptz, shipping bigint, commission bigint) on commit drop;
  truncate _kpi_ord;
  insert into _kpi_ord
  select o.id, o.customer_id, o.paid_at, o.shipping_cents, o.commission_cents
    from public.orders o
   where o.store_id = p_store and o.paid_at >= v_start and o.paid_at < v_end and o.status <> 'cancelado'
     and (v_seller is null or o.seller_id = v_seller)
     and (p_channel is null or o.channel = p_channel)
     and (not v_item_filter or exists (
       select 1 from public.order_items oi join public.products p on p.id = oi.product_id
        where oi.order_id = o.id and (p_category is null or p.category_id = p_category)
          and (p_collection is null or p.collection_id = p_collection)));

  if v_item_filter then
    select a.revenue as revenue, a.pieces as pieces, count(*)::int as orders,
           coalesce(sum(shipping), 0)::bigint as shipping, coalesce(sum(commission), 0)::bigint as commission
      into a from _kpi_ord;
  end if;

  select count(distinct customer_id)::int into v_active from _kpi_ord;
  select count(*)::int into v_new from (
    select k.customer_id from _kpi_ord k where k.customer_id is not null group by k.customer_id
    having min(k.paid_at) <= (select min(o2.paid_at) from public.orders o2
                               where o2.customer_id = k.customer_id and o2.paid_at is not null and o2.status <> 'cancelado')) t;
  select count(*)::int into v_recur from (select distinct customer_id from _kpi_ord where customer_id is not null) c
   where exists (select 1 from public.orders o2 where o2.customer_id = c.customer_id and o2.paid_at < v_start and o2.status <> 'cancelado');
  select count(*)::int, coalesce(sum(o.total_cents - o.shipping_cents), 0)::bigint into v_canc, v_canc_v
    from public.orders o
   where o.store_id = p_store and o.canceled_at >= v_start and o.canceled_at < v_end
     and (v_seller is null or o.seller_id = v_seller) and (p_channel is null or o.channel = p_channel);
  if v_is_admin then
    select coalesce(sum(oi.qty * coalesce(c.unit_cost_cents, 0)), 0)::bigint into v_cost
      from _kpi_ord k join public.order_items oi on oi.order_id = k.id
      join public.products p on p.id = oi.product_id
      left join public.order_item_costs c on c.order_item_id = oi.id
     where (p_category is null or p.category_id = p_category) and (p_collection is null or p.collection_id = p_collection);
  end if;

  return jsonb_build_object(
    'from', p_from, 'to', p_to,
    'revenue_cents', a.revenue, 'orders', a.orders, 'pieces', a.pieces,
    'avg_ticket_cents', case when a.orders > 0 then round(a.revenue::numeric / a.orders) else 0 end,
    'pa', case when a.orders > 0 then round(a.pieces::numeric / a.orders, 2) else 0 end,
    'new_customers', v_new, 'recurring_customers', v_recur, 'active_customers', v_active,
    'shipping_cents', a.shipping, 'commission_cents', a.commission,
    'canceled_orders', v_canc, 'canceled_cents', v_canc_v,
    'margin_cents', case when v_is_admin then a.revenue - v_cost end,
    'margin_pct', case when v_is_admin and a.revenue > 0 then round((a.revenue - v_cost) * 100.0 / a.revenue, 1) end
  );
end;
$$;
-- usa tabela temporária: precisa ser VOLATILE
alter function public.kpi_period(uuid, date, date, uuid, public.order_channel, uuid, uuid) volatile;
alter function public.kpi_summary(uuid, date, date, date, date, uuid, public.order_channel, uuid, uuid) volatile;

create or replace function public.sales_series(
  p_store uuid, p_from date, p_to date, p_bucket text default 'day',
  p_seller uuid default null, p_channel public.order_channel default null
)
returns table (bucket text, channel public.order_channel, revenue_cents bigint, orders int, pieces int)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare v_seller uuid := public.kpi_scope(p_store, p_seller);
begin
  if p_bucket = 'hour' then
    return query
    select lpad(extract(hour from (o.paid_at at time zone 'America/Sao_Paulo'))::text, 2, '0'), o.channel,
           sum(o.subtotal_cents - o.discount_cents)::bigint, count(*)::int, sum(o.items_count)::int
      from public.orders o
     where o.store_id = p_store
       and o.paid_at >= (p_from::timestamp at time zone 'America/Sao_Paulo')
       and o.paid_at < ((p_to + 1)::timestamp at time zone 'America/Sao_Paulo')
       and o.status <> 'cancelado'
       and (v_seller is null or o.seller_id = v_seller)
       and (p_channel is null or o.channel = p_channel)
     group by 1, 2 order by 1, 2;
    return;
  end if;
  return query
  select case p_bucket when 'month' then to_char(d.day, 'YYYY-MM') when 'weekday' then extract(isodow from d.day)::text
              else to_char(d.day, 'YYYY-MM-DD') end,
         d.channel, sum(d.revenue_cents)::bigint, sum(d.orders)::int, sum(d.pieces)::int
    from public.sales_daily d
   where d.store_id = p_store and d.day between p_from and p_to
     and (v_seller is null or d.seller_key = v_seller)
     and (p_channel is null or d.channel = p_channel)
   group by 1, 2 order by 1, 2;
end;
$$;

create or replace function public.sales_breakdown(
  p_store uuid, p_from date, p_to date, p_dim text,
  p_seller uuid default null, p_channel public.order_channel default null, p_limit int default 20
)
returns table (key text, label text, qty bigint, revenue_cents bigint, orders bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare v_seller uuid := public.kpi_scope(p_store, p_seller);
begin
  return query
  select x.key, x.label, sum(x.qty)::bigint, sum(x.net)::bigint, sum(x.lines)::bigint
    from (
      select case p_dim
               when 'category' then coalesce(p.category_id::text, '-')
               when 'collection' then coalesce(p.collection_id::text, '-')
               when 'size' then i.size
               when 'wash' then coalesce(p.wash, i.color)
               when 'color' then i.color
               when 'fit' then coalesce(p.fit, '-')
               when 'channel' then i.channel::text
               else '-' end as key,
             case p_dim
               when 'category' then coalesce(c.name, 'Sem categoria')
               when 'collection' then coalesce(co.name, 'Sem coleção')
               when 'size' then i.size
               when 'wash' then coalesce(p.wash, i.color)
               when 'color' then i.color
               when 'fit' then coalesce(p.fit, 'Sem modelagem')
               when 'channel' then case i.channel when 'pdv' then 'Loja (PDV)' else 'WhatsApp' end
               else '-' end as label,
             i.qty, i.net_cents as net, i.order_lines as lines
        from public.sales_daily_items i
        join public.products p on p.id = i.product_id
        left join public.categories c on c.id = p.category_id
        left join public.collections co on co.id = p.collection_id
       where i.store_id = p_store and i.day between p_from and p_to
         and (v_seller is null or i.seller_key = v_seller)
         and (p_channel is null or i.channel = p_channel)
    ) x
   group by x.key, x.label
   order by 4 desc
   limit p_limit;
end;
$$;

create or replace function public.top_products(
  p_store uuid, p_from date, p_to date, p_by text default 'revenue', p_limit int default 10,
  p_seller uuid default null, p_channel public.order_channel default null
)
returns table (product_id uuid, ref text, name text, image text, qty bigint, revenue_cents bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare v_seller uuid := public.kpi_scope(p_store, p_seller);
begin
  return query
  select p.id, p.ref, p.name, p.cover_image_url, sum(i.qty)::bigint, sum(i.net_cents)::bigint
    from public.sales_daily_items i
    join public.products p on p.id = i.product_id
   where i.store_id = p_store and i.day between p_from and p_to
     and (v_seller is null or i.seller_key = v_seller)
     and (p_channel is null or i.channel = p_channel)
   group by p.id
   order by case when p_by = 'qty' then sum(i.qty) else sum(i.net_cents) end desc
   limit p_limit;
end;
$$;

create or replace function public.seller_ranking(p_store uuid, p_from date, p_to date)
returns table (seller_id uuid, full_name text, avatar_url text, rank_position int, revenue_cents bigint, orders int, pieces int,
               goal_cents bigint, goal_pct numeric, is_me boolean)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_role public.app_role := public.auth_role();
  v_show boolean;
begin
  if v_role is null or p_store is distinct from public.auth_store() or v_role not in ('admin', 'gerente', 'vendedora') then
    raise exception 'Acesso negado' using errcode = '42501';
  end if;
  select ranking_show_values into v_show from public.settings where store_id = p_store;
  return query
  with s as (
    select pr.id, pr.full_name, pr.avatar_url,
           coalesce(sum(d.revenue_cents), 0)::bigint as revenue,
           coalesce(sum(d.orders), 0)::int as orders, coalesce(sum(d.pieces), 0)::int as pieces,
           (select g.amount_cents from public.goals g where g.store_id = p_store and g.seller_id = pr.id
              and g.month = date_trunc('month', p_to)::date) as goal
      from public.profiles pr
      left join public.sales_daily d on d.store_id = p_store and d.seller_key = pr.id and d.day between p_from and p_to
     where pr.store_id = p_store and pr.role = 'vendedora' and pr.active
     group by pr.id
  )
  select s.id, s.full_name, s.avatar_url, (rank() over (order by s.revenue desc))::int,
         case when v_role <> 'vendedora' or coalesce(v_show, false) or s.id = auth.uid() then s.revenue end,
         case when v_role <> 'vendedora' or coalesce(v_show, false) or s.id = auth.uid() then s.orders end,
         case when v_role <> 'vendedora' or coalesce(v_show, false) or s.id = auth.uid() then s.pieces end,
         case when v_role <> 'vendedora' or coalesce(v_show, false) or s.id = auth.uid() then s.goal end,
         case when s.goal > 0 then round(s.revenue * 100.0 / s.goal, 1) end,
         s.id = auth.uid()
    from s
   order by 4, 2;
end;
$$;

-- "Atenção hoje": contagens diretas (sem varrer a view de alertas inteira)
create or replace function public.attention_today(p_store uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  perform public.kpi_scope(p_store, null);
  return jsonb_build_object(
    'paid_waiting', (select count(*) from public.orders where store_id = p_store and status = 'pago'),
    'in_picking', (select count(*) from public.orders where store_id = p_store and status in ('em_separacao', 'conferido', 'embalado')),
    'stock_critical', (select count(*) from public.stock_balances b join public.product_variants v on v.id = b.variant_id
                        join public.products p on p.id = v.product_id
                        where b.store_id = p_store and v.active and p.active and (b.available <= 0 or b.available <= v.min_stock)),
    'cant_lose_no_contact', (select count(*) from public.mv_rfm m join public.customers c on c.id = m.customer_id
                              where m.store_id = p_store and m.segment = 'nao_pode_perder'
                                and (c.last_contact_at is null or c.last_contact_at < now() - interval '14 days')),
    'awaiting_payment', (select count(*) from public.orders where store_id = p_store and status = 'aguardando_pagamento'),
    'meta_failed', (select count(*) from public.meta_events_queue where store_id = p_store and status = 'failed')
  );
end;
$$;

-- grants dos objetos recriados
grant select on public.v_sales_daily, public.v_product_performance, public.v_stock_alerts, public.v_abc_curve to authenticated, service_role;
