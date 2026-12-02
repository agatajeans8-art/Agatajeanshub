-- =====================================================================
-- Analytics: views de vendas, KPIs com comparação, ranking, produtos,
-- alertas de estoque, curva ABC e RFM. Tudo no fuso America/Sao_Paulo.
-- "Valor vendido" = mercadoria líquida (subtotal − desconto), SEM frete,
-- de pedidos pagos (paid_at) e não cancelados.
-- =====================================================================

-- ---------- linhas de venda (item) ----------
create or replace view public.v_sales_lines
with (security_invoker = true)
as
select
  o.store_id,
  o.id as order_id,
  o.paid_at,
  public.sp_date(o.paid_at) as sale_date,
  o.channel,
  o.seller_id,
  o.customer_id,
  oi.product_id,
  oi.variant_id,
  p.category_id,
  p.collection_id,
  p.fit,
  coalesce(p.wash, oi.color) as wash,
  oi.color,
  oi.size,
  oi.qty,
  oi.total_cents as gross_cents,
  round(oi.total_cents * case when o.subtotal_cents > 0
                              then (o.subtotal_cents - o.discount_cents)::numeric / o.subtotal_cents
                              else 1 end)::bigint as net_cents
from public.orders o
join public.order_items oi on oi.order_id = o.id
join public.products p on p.id = oi.product_id
where o.paid_at is not null and o.status <> 'cancelado';

-- ---------- vendas por dia / canal / vendedora ----------
create or replace view public.v_sales_daily
with (security_invoker = true)
as
select
  o.store_id,
  public.sp_date(o.paid_at) as day,
  o.channel,
  o.seller_id,
  count(*)::int as orders,
  sum(o.subtotal_cents - o.discount_cents)::bigint as revenue_cents,
  sum(o.items_count)::int as pieces,
  sum(o.shipping_cents)::bigint as shipping_cents,
  sum(o.commission_cents)::bigint as commission_cents
from public.orders o
where o.paid_at is not null and o.status <> 'cancelado'
group by 1, 2, 3, 4;

-- ---------- contexto de segurança para funções de KPI ----------
-- Retorna o seller efetivo (vendedora sempre ela mesma) ou levanta acesso negado.
create or replace function public.kpi_scope(p_store uuid, p_seller uuid)
returns uuid
language plpgsql
stable
security definer
set search_path = public
as $$
declare v_role public.app_role := public.auth_role();
begin
  if v_role is null or p_store is distinct from public.auth_store() then
    raise exception 'Acesso negado' using errcode = '42501';
  end if;
  if v_role = 'vendedora' then return auth.uid(); end if;
  if v_role in ('admin', 'gerente') then return p_seller; end if;
  raise exception 'Acesso negado' using errcode = '42501';
end;
$$;

-- ---------- KPIs de um período ----------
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
  v jsonb;
begin
  with ord as (
    select o.id, o.customer_id, o.paid_at,
           case when v_item_filter then coalesce(f.net, 0) else o.subtotal_cents - o.discount_cents end as revenue,
           case when v_item_filter then coalesce(f.qty, 0) else o.items_count end as pieces,
           o.shipping_cents, o.commission_cents
      from public.orders o
      left join lateral (
        select sum(round(oi.total_cents * case when o.subtotal_cents > 0 then (o.subtotal_cents - o.discount_cents)::numeric / o.subtotal_cents else 1 end))::bigint as net,
               sum(oi.qty)::int as qty
          from public.order_items oi join public.products p on p.id = oi.product_id
         where oi.order_id = o.id
           and (p_category is null or p.category_id = p_category)
           and (p_collection is null or p.collection_id = p_collection)
      ) f on v_item_filter
     where o.store_id = p_store and o.paid_at >= v_start and o.paid_at < v_end and o.status <> 'cancelado'
       and (v_seller is null or o.seller_id = v_seller)
       and (p_channel is null or o.channel = p_channel)
       and (not v_item_filter or coalesce(f.qty, 0) > 0)
  ),
  agg as (
    select coalesce(sum(revenue), 0)::bigint as revenue, count(*)::int as orders, coalesce(sum(pieces), 0)::int as pieces,
           coalesce(sum(shipping_cents), 0)::bigint as shipping, coalesce(sum(commission_cents), 0)::bigint as commission,
           count(distinct customer_id)::int as active
      from ord
  ),
  cust as (
    select ord.customer_id, min(ord.paid_at) as first_in_period
      from ord where ord.customer_id is not null group by ord.customer_id
  ),
  newc as (
    select count(*)::int as n from cust
     where cust.first_in_period = (select min(o2.paid_at) from public.orders o2
                                   where o2.customer_id = cust.customer_id and o2.paid_at is not null and o2.status <> 'cancelado')
  ),
  recur as (
    select count(*)::int as n from cust
     where exists (select 1 from public.orders o2 where o2.customer_id = cust.customer_id
                     and o2.paid_at < v_start and o2.status <> 'cancelado')
  ),
  canc as (
    select count(*)::int as n, coalesce(sum(o.total_cents - o.shipping_cents), 0)::bigint as v
      from public.orders o
     where o.store_id = p_store and o.canceled_at >= v_start and o.canceled_at < v_end
       and (v_seller is null or o.seller_id = v_seller)
       and (p_channel is null or o.channel = p_channel)
  ),
  cost as (
    select coalesce(sum(oi.qty * coalesce(c.unit_cost_cents, 0)), 0)::bigint as v
      from ord
      join public.order_items oi on oi.order_id = ord.id
      join public.products p on p.id = oi.product_id
      left join public.order_item_costs c on c.order_item_id = oi.id
     where v_is_admin
       and (p_category is null or p.category_id = p_category)
       and (p_collection is null or p.collection_id = p_collection)
  )
  select jsonb_build_object(
    'from', p_from, 'to', p_to,
    'revenue_cents', agg.revenue,
    'orders', agg.orders,
    'pieces', agg.pieces,
    'avg_ticket_cents', case when agg.orders > 0 then round(agg.revenue::numeric / agg.orders) else 0 end,
    'pa', case when agg.orders > 0 then round(agg.pieces::numeric / agg.orders, 2) else 0 end,
    'new_customers', newc.n,
    'recurring_customers', recur.n,
    'active_customers', agg.active,
    'shipping_cents', agg.shipping,
    'commission_cents', agg.commission,
    'canceled_orders', canc.n,
    'canceled_cents', canc.v,
    'margin_cents', case when v_is_admin then agg.revenue - cost.v end,
    'margin_pct', case when v_is_admin and agg.revenue > 0 then round((agg.revenue - cost.v) * 100.0 / agg.revenue, 1) end
  ) into v
  from agg, newc, recur, canc, cost;
  return v;
end;
$$;

create or replace function public.kpi_summary(
  p_store uuid, p_from date, p_to date, p_compare_from date, p_compare_to date,
  p_seller uuid default null, p_channel public.order_channel default null,
  p_category uuid default null, p_collection uuid default null
)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'current', public.kpi_period(p_store, p_from, p_to, p_seller, p_channel, p_category, p_collection),
    'previous', public.kpi_period(p_store, p_compare_from, p_compare_to, p_seller, p_channel, p_category, p_collection)
  )
$$;

-- ---------- série temporal ----------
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
  return query
  select case p_bucket
           when 'hour' then lpad(extract(hour from (o.paid_at at time zone 'America/Sao_Paulo'))::text, 2, '0')
           when 'month' then to_char(public.sp_date(o.paid_at), 'YYYY-MM')
           when 'weekday' then extract(isodow from public.sp_date(o.paid_at))::text
           else to_char(public.sp_date(o.paid_at), 'YYYY-MM-DD') end as bucket,
         o.channel,
         sum(o.subtotal_cents - o.discount_cents)::bigint,
         count(*)::int,
         sum(o.items_count)::int
    from public.orders o
   where o.store_id = p_store
     and o.paid_at >= (p_from::timestamp at time zone 'America/Sao_Paulo')
     and o.paid_at < ((p_to + 1)::timestamp at time zone 'America/Sao_Paulo')
     and o.status <> 'cancelado'
     and (v_seller is null or o.seller_id = v_seller)
     and (p_channel is null or o.channel = p_channel)
   group by 1, 2
   order by 1, 2;
end;
$$;

-- ---------- quebras (categoria, tamanho, lavagem, cor, coleção, modelagem, canal) ----------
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
  select x.key, x.label, sum(x.qty)::bigint, sum(x.net_cents)::bigint, count(distinct x.order_id)::bigint
    from (
      select case p_dim
               when 'category' then coalesce(l.category_id::text, '-')
               when 'collection' then coalesce(l.collection_id::text, '-')
               when 'size' then l.size
               when 'wash' then l.wash
               when 'color' then l.color
               when 'fit' then coalesce(l.fit, '-')
               when 'channel' then l.channel::text
               else '-' end as key,
             case p_dim
               when 'category' then coalesce(c.name, 'Sem categoria')
               when 'collection' then coalesce(co.name, 'Sem coleção')
               when 'size' then l.size
               when 'wash' then l.wash
               when 'color' then l.color
               when 'fit' then coalesce(l.fit, 'Sem modelagem')
               when 'channel' then case l.channel when 'pdv' then 'Loja (PDV)' else 'WhatsApp' end
               else '-' end as label,
             l.qty, l.net_cents, l.order_id
        from public.v_sales_lines l
        left join public.categories c on c.id = l.category_id
        left join public.collections co on co.id = l.collection_id
       where l.store_id = p_store
         and l.paid_at >= (p_from::timestamp at time zone 'America/Sao_Paulo')
         and l.paid_at < ((p_to + 1)::timestamp at time zone 'America/Sao_Paulo')
         and (v_seller is null or l.seller_id = v_seller)
         and (p_channel is null or l.channel = p_channel)
    ) x
   group by x.key, x.label
   order by 4 desc
   limit p_limit;
end;
$$;

-- ---------- top produtos ----------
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
  select p.id, p.ref, p.name, p.cover_image_url, sum(l.qty)::bigint, sum(l.net_cents)::bigint
    from public.v_sales_lines l
    join public.products p on p.id = l.product_id
   where l.store_id = p_store
     and l.paid_at >= (p_from::timestamp at time zone 'America/Sao_Paulo')
     and l.paid_at < ((p_to + 1)::timestamp at time zone 'America/Sao_Paulo')
     and (v_seller is null or l.seller_id = v_seller)
     and (p_channel is null or l.channel = p_channel)
   group by p.id
   order by case when p_by = 'qty' then sum(l.qty) else sum(l.net_cents) end desc
   limit p_limit;
end;
$$;

-- ---------- ranking de vendedoras ----------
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
           coalesce(sum(o.subtotal_cents - o.discount_cents), 0)::bigint as revenue,
           count(o.id)::int as orders, coalesce(sum(o.items_count), 0)::int as pieces,
           (select g.amount_cents from public.goals g where g.store_id = p_store and g.seller_id = pr.id
              and g.month = date_trunc('month', p_to)::date) as goal
      from public.profiles pr
      left join public.orders o on o.seller_id = pr.id and o.paid_at is not null and o.status <> 'cancelado'
        and o.paid_at >= (p_from::timestamp at time zone 'America/Sao_Paulo')
        and o.paid_at < ((p_to + 1)::timestamp at time zone 'America/Sao_Paulo')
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

-- ---------- desempenho por produto ----------
create or replace view public.v_product_performance
with (security_invoker = true)
as
with sales as (
  select l.product_id,
         sum(l.qty) filter (where l.paid_at >= now() - interval '30 days')::int as qty_30d,
         sum(l.qty) filter (where l.paid_at >= now() - interval '90 days')::int as qty_90d,
         sum(l.net_cents) filter (where l.paid_at >= now() - interval '90 days')::bigint as revenue_90d,
         max(l.paid_at) as last_sale_at
    from public.v_sales_lines l
   group by l.product_id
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
       s.last_sale_at,
       case when s.last_sale_at is null then (public.sp_today() - public.sp_date(p.created_at))
            else (public.sp_today() - public.sp_date(s.last_sale_at)) end as days_since_last_sale,
       round(coalesce(s.qty_30d, 0) / 30.0, 2) as avg_daily_30d,
       case when coalesce(s.qty_30d, 0) > 0 then round(coalesce(st.available, 0) / (s.qty_30d / 30.0), 1) end as coverage_days,
       round(coalesce(s.qty_90d, 0)::numeric / greatest(coalesce(st.on_hand, 0), 1), 2) as turnover_90d
  from public.products p
  left join sales s on s.product_id = p.id
  left join stock st on st.product_id = p.id;

-- ---------- alertas de estoque (por variação) ----------
create or replace view public.v_stock_alerts
with (security_invoker = true)
as
with sales as (
  select l.variant_id, sum(l.qty)::numeric as qty_30d
    from public.v_sales_lines l
   where l.paid_at >= now() - interval '30 days'
   group by l.variant_id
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

-- ---------- curva ABC (90 dias por faturamento) ----------
create or replace view public.v_abc_curve
with (security_invoker = true)
as
with r as (
  select l.store_id, l.product_id, sum(l.net_cents)::bigint as revenue, sum(l.qty)::bigint as qty
    from public.v_sales_lines l
   where l.paid_at >= now() - interval '90 days'
   group by l.store_id, l.product_id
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

-- ---------- RFM ----------
create or replace function public.rfm_segment(r int, f int, m int)
returns text
language sql
immutable
as $$
  select case
    when r >= 4 and round((f + m) / 2.0) >= 4 then 'campeoes'
    when r >= 3 and round((f + m) / 2.0) >= 4 then 'leais'
    when r >= 4 and round((f + m) / 2.0) between 2 and 3 then 'potenciais_leais'
    when r >= 4 and round((f + m) / 2.0) <= 1 then 'novos'
    when r = 3 and round((f + m) / 2.0) <= 1 then 'promissores'
    when r = 3 and round((f + m) / 2.0) between 2 and 3 then 'precisam_atencao'
    when r = 2 and round((f + m) / 2.0) <= 2 then 'quase_dormindo'
    when r <= 2 and round((f + m) / 2.0) between 3 and 4 then 'em_risco'
    when r <= 2 and round((f + m) / 2.0) >= 5 then 'nao_pode_perder'
    when r = 2 and round((f + m) / 2.0) >= 2 then 'hibernando'
    when r = 1 and round((f + m) / 2.0) = 2 then 'hibernando'
    else 'perdidos' end
$$;

create materialized view public.mv_rfm as
with base as (
  select c.store_id, c.id as customer_id, c.seller_id,
         max(o.paid_at) as last_order_at,
         (public.sp_today() - public.sp_date(max(o.paid_at)))::int as recency_days,
         count(o.id) filter (where o.paid_at >= now() - interval '12 months')::int as frequency,
         coalesce(sum(o.subtotal_cents - o.discount_cents) filter (where o.paid_at >= now() - interval '12 months'), 0)::bigint as monetary_cents,
         count(o.id)::int as lifetime_orders,
         coalesce(sum(o.subtotal_cents - o.discount_cents), 0)::bigint as lifetime_cents,
         min(o.paid_at) as first_order_at
    from public.customers c
    join public.orders o on o.customer_id = c.id and o.paid_at is not null and o.status <> 'cancelado'
   group by c.store_id, c.id
),
scored as (
  select b.*,
         ntile(5) over (partition by store_id order by recency_days desc, customer_id) as r,
         ntile(5) over (partition by store_id order by frequency, customer_id) as f,
         ntile(5) over (partition by store_id order by monetary_cents, customer_id) as m
    from base b
)
select s.*, public.rfm_segment(s.r, s.f, s.m) as segment, now() as computed_at
  from scored s;
create unique index mv_rfm_customer_uq on public.mv_rfm (customer_id);
create index mv_rfm_store_segment_idx on public.mv_rfm (store_id, segment);
revoke all on public.mv_rfm from anon, authenticated;

-- Acesso ao MV restrito à loja do usuário (MV não tem RLS)
create or replace function public.rfm_scores()
returns setof public.mv_rfm
language sql
stable
security definer
set search_path = public
as $$
  select * from public.mv_rfm where store_id = public.auth_store()
$$;

-- View com RLS do cliente aplicada (vendedora só vê as dela)
create or replace view public.v_rfm
with (security_invoker = true)
as
select m.customer_id, m.store_id, m.seller_id, m.last_order_at, m.recency_days, m.frequency, m.monetary_cents,
       m.lifetime_orders, m.lifetime_cents, m.first_order_at, m.r, m.f, m.m, m.segment, m.computed_at,
       c.name, c.trade_name, c.whatsapp, c.city, c.state, c.last_contact_at, c.marketing_consent
  from public.rfm_scores() m
  join public.customers c on c.id = m.customer_id;

create or replace function public.refresh_rfm()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  refresh materialized view concurrently public.mv_rfm;
exception when feature_not_supported or object_not_in_prerequisite_state then
  refresh materialized view public.mv_rfm;
end;
$$;

-- ---------- card "Atenção hoje" ----------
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
    'stock_critical', (select count(*) from public.v_stock_alerts where store_id = p_store and level in ('esgotado', 'critico')),
    'cant_lose_no_contact', (select count(*) from public.mv_rfm m join public.customers c on c.id = m.customer_id
                              where m.store_id = p_store and m.segment = 'nao_pode_perder'
                                and (c.last_contact_at is null or c.last_contact_at < now() - interval '14 days')),
    'awaiting_payment', (select count(*) from public.orders where store_id = p_store and status = 'aguardando_pagamento'),
    'meta_failed', (select count(*) from public.meta_events_queue where store_id = p_store and status = 'failed')
  );
end;
$$;
