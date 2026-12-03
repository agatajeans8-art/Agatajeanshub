-- =====================================================================
-- Zera os dados de operação de uma loja para o início do uso real.
-- APAGA: pedidos, pagamentos, itens, histórico, caixa, estoque (ledger e saldos),
-- inventários, produtos/variações/fotos/custos, clientes/consentimentos/atribuição,
-- metas, comissões, eventos do Meta, investimento, auditoria, agregados, fornecedores,
-- coleções. MANTÉM: loja, configurações, grades de tamanho, categorias e usuários.
-- Reinicia a numeração de pedidos (#1001) e dos códigos de barras internos.
-- Só service_role (script com confirmação). Irreversível.
-- =====================================================================
create or replace function public.reset_store_data(p_store uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_orders int; v_products int; v_customers int;
begin
  perform set_config('app.allow_ledger_purge', 'on', true);
  select count(*) into v_orders from public.orders where store_id = p_store;
  select count(*) into v_products from public.products where store_id = p_store;
  select count(*) into v_customers from public.customers where store_id = p_store;

  -- triggers de agregados não precisam rodar linha a linha: zeramos os agregados no fim
  alter table public.orders disable trigger trg_orders_sales_aggregates_delete;

  delete from public.meta_events_queue where store_id = p_store;
  delete from public.campaign_spend where store_id = p_store;
  delete from public.ctwa_referrals where store_id = p_store;
  delete from public.cash_movements where store_id = p_store;
  delete from public.payments where store_id = p_store;
  delete from public.order_status_history where store_id = p_store;
  delete from public.order_item_costs where store_id = p_store;
  delete from public.order_items where store_id = p_store;
  update public.attribution set order_id = null where store_id = p_store;
  delete from public.orders where store_id = p_store;
  delete from public.cash_sessions where store_id = p_store;
  delete from public.inventory_count_items where store_id = p_store;
  delete from public.inventory_counts where store_id = p_store;
  delete from public.stock_movements where store_id = p_store;
  delete from public.stock_balances where store_id = p_store;
  delete from public.product_images where store_id = p_store;
  delete from public.variant_costs where store_id = p_store;
  delete from public.product_costs where store_id = p_store;
  delete from public.product_price_tiers where store_id = p_store;
  delete from public.product_variants where store_id = p_store;
  delete from public.products where store_id = p_store;
  delete from public.suppliers where store_id = p_store;
  delete from public.collections where store_id = p_store;
  delete from public.attribution where store_id = p_store;
  delete from public.customer_consents where store_id = p_store;
  delete from public.customers where store_id = p_store;
  delete from public.goals where store_id = p_store;
  delete from public.commission_rules where store_id = p_store;
  delete from public.sales_daily where store_id = p_store;
  delete from public.sales_daily_items where store_id = p_store;
  delete from public.audit_log where store_id = p_store;

  alter table public.orders enable trigger trg_orders_sales_aggregates_delete;

  -- numeração do zero (só se não houver outra loja com dados)
  if not exists (select 1 from public.orders) then
    perform setval('public.order_number_seq', 1001, false);
  end if;
  if not exists (select 1 from public.product_variants) then
    perform setval('public.ean_seq', 1, false);
  end if;

  perform public.refresh_rfm();
  return jsonb_build_object('pedidos_apagados', v_orders, 'produtos_apagados', v_products, 'clientes_apagados', v_customers);
end;
$$;
revoke execute on function public.reset_store_data(uuid) from public, anon, authenticated;
grant execute on function public.reset_store_data(uuid) to service_role;
