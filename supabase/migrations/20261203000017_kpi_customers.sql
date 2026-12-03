-- =====================================================================
-- kpi_period: clientes novos/recorrentes via customers.first_order_at
-- (mantido a cada pagamento) — remove subconsultas por cliente (≈250 ms → poucos ms).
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
  -- novos/recorrentes pela 1ª compra mantida em customers.first_order_at (sem subconsulta por cliente)
  select count(*) filter (where c.first_order_at >= v_start and c.first_order_at < v_end)::int,
         count(*) filter (where c.first_order_at < v_start)::int
    into v_new, v_recur
    from (select distinct customer_id from _kpi_ord where customer_id is not null) k
    join public.customers c on c.id = k.customer_id;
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
alter function public.kpi_period(uuid, date, date, uuid, public.order_channel, uuid, uuid) volatile;
