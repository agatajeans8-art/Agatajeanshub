-- =====================================================================
-- Performance da RLS
-- Antes: policies chamavam can_see_order(seller_id, channel, status) e
-- can_see_order_id(order_id) para CADA linha (≈4 ms por linha de order_items).
-- Agora: os helpers (auth.uid(), perfil e loja) entram como (select …) —
-- avaliados uma vez por consulta (initPlan) — e o gestor não paga subconsulta.
-- =====================================================================

-- helpers: STABLE + SECURITY DEFINER (perfil/loja do usuário sem RLS recursiva)
create or replace function public.auth_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$ select role from public.profiles where id = (select auth.uid()) and active $$;

create or replace function public.auth_store()
returns uuid
language sql
stable
security definer
set search_path = public
as $$ select store_id from public.profiles where id = (select auth.uid()) and active $$;

create or replace function public.has_role(variadic roles public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role = any (roles) from public.profiles where id = (select auth.uid()) and active), false)
$$;

-- ---------- pedidos ----------
drop policy if exists orders_select on public.orders;
create policy orders_select on public.orders for select to authenticated
  using (
    store_id = (select public.auth_store())
    and (
      (select public.has_role('admin', 'gerente'))
      or ((select public.has_role('vendedora')) and seller_id = (select auth.uid()))
      or ((select public.has_role('caixa')) and channel = 'pdv')
      or ((select public.has_role('estoque')) and status not in ('rascunho', 'aguardando_pagamento'))
    )
  );

drop policy if exists order_items_select on public.order_items;
create policy order_items_select on public.order_items for select to authenticated
  using (
    store_id = (select public.auth_store())
    and ((select public.has_role('admin', 'gerente'))
         or exists (select 1 from public.orders o where o.id = order_items.order_id))
  );

drop policy if exists order_status_history_select on public.order_status_history;
create policy order_status_history_select on public.order_status_history for select to authenticated
  using (
    store_id = (select public.auth_store())
    and ((select public.has_role('admin', 'gerente'))
         or exists (select 1 from public.orders o where o.id = order_status_history.order_id))
  );

drop policy if exists payments_select on public.payments;
create policy payments_select on public.payments for select to authenticated
  using (
    store_id = (select public.auth_store())
    and ((select public.has_role('admin', 'gerente'))
         or exists (select 1 from public.orders o where o.id = payments.order_id))
  );

-- ---------- clientes ----------
drop policy if exists customers_select on public.customers;
create policy customers_select on public.customers for select to authenticated
  using (
    store_id = (select public.auth_store())
    and ((select public.has_role('admin', 'gerente', 'caixa', 'estoque')) or seller_id = (select auth.uid()))
  );

drop policy if exists customers_insert on public.customers;
create policy customers_insert on public.customers for insert to authenticated
  with check (
    store_id = (select public.auth_store())
    and (select public.has_role('admin', 'gerente', 'caixa', 'vendedora'))
    and (not (select public.has_role('vendedora')) or seller_id = (select auth.uid()))
  );

drop policy if exists customers_update on public.customers;
create policy customers_update on public.customers for update to authenticated
  using (store_id = (select public.auth_store()) and (
    (select public.has_role('admin', 'gerente', 'caixa')) or ((select public.has_role('vendedora')) and seller_id = (select auth.uid()))))
  with check (store_id = (select public.auth_store()) and (
    (select public.has_role('admin', 'gerente', 'caixa')) or ((select public.has_role('vendedora')) and seller_id = (select auth.uid()))));

-- ---------- caixa, metas, comissões, perfil ----------
drop policy if exists cash_sessions_select on public.cash_sessions;
create policy cash_sessions_select on public.cash_sessions for select to authenticated
  using (store_id = (select public.auth_store()) and ((select public.is_manager()) or opened_by = (select auth.uid())));

drop policy if exists cash_movements_select on public.cash_movements;
create policy cash_movements_select on public.cash_movements for select to authenticated
  using (store_id = (select public.auth_store()) and ((select public.is_manager()) or exists (
    select 1 from public.cash_sessions s where s.id = cash_movements.session_id and s.opened_by = (select auth.uid()))));

drop policy if exists goals_select on public.goals;
create policy goals_select on public.goals for select to authenticated
  using (store_id = (select public.auth_store()) and ((select public.is_manager()) or seller_id = (select auth.uid()) or seller_id is null));

drop policy if exists commission_rules_select on public.commission_rules;
create policy commission_rules_select on public.commission_rules for select to authenticated
  using (store_id = (select public.auth_store()) and ((select public.is_manager()) or seller_id = (select auth.uid())));

drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------- índices usados por policies e filtros ----------
create index if not exists orders_store_seller_paid_idx on public.orders (store_id, seller_id, paid_at);
create index if not exists orders_store_channel_idx on public.orders (store_id, channel, created_at desc);
create index if not exists orders_store_updated_idx on public.orders (store_id, updated_at desc);
create index if not exists orders_store_customer_idx on public.orders (store_id, customer_id);
create index if not exists order_items_store_idx on public.order_items (store_id);
create index if not exists payments_store_idx on public.payments (store_id);
create index if not exists order_status_history_store_idx on public.order_status_history (store_id);
create index if not exists customers_store_name_idx on public.customers (store_id, name);
create index if not exists stock_balances_store_available_idx on public.stock_balances (store_id, available);
create index if not exists product_variants_ean_idx on public.product_variants (ean);
create index if not exists product_variants_sku_idx on public.product_variants (sku);
create index if not exists product_variants_store_product_idx on public.product_variants (store_id, product_id);
-- busca (PDV, pedidos, clientes): trigram por coluna (o ILIKE '%x%' usa cada uma)
create index if not exists products_ref_trgm_idx on public.products using gin (ref gin_trgm_ops);
create index if not exists products_name_trgm_idx on public.products using gin (name gin_trgm_ops);
create index if not exists customers_name_trgm_idx on public.customers using gin (name gin_trgm_ops);
create index if not exists customers_trade_trgm_idx on public.customers using gin (trade_name gin_trgm_ops);
create index if not exists customers_whatsapp_trgm_idx on public.customers using gin (whatsapp gin_trgm_ops);
create index if not exists customers_city_trgm_idx on public.customers using gin (city gin_trgm_ops);
create index if not exists cash_sessions_store_opened_by_idx on public.cash_sessions (store_id, opened_by, status);
create index if not exists goals_store_month_idx on public.goals (store_id, month);
