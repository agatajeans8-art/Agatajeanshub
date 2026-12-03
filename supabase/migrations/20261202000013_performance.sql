-- =====================================================================
-- Revisão de performance: índices para os caminhos quentes
-- =====================================================================
create index if not exists customers_store_whatsapp_idx on public.customers (store_id, whatsapp);
create index if not exists orders_store_canceled_idx on public.orders (store_id, canceled_at) where canceled_at is not null;
create index if not exists orders_attribution_idx on public.orders (attribution_id) where attribution_id is not null;
create index if not exists orders_cash_session_idx on public.orders (cash_session_id) where cash_session_id is not null;
create index if not exists orders_open_status_idx on public.orders (store_id, status, created_at desc)
  where status in ('rascunho', 'aguardando_pagamento', 'pago', 'em_separacao', 'conferido', 'embalado', 'enviado');
create index if not exists meta_events_order_idx on public.meta_events_queue (order_id) where order_id is not null;
create index if not exists meta_events_customer_idx on public.meta_events_queue (customer_id);
create index if not exists customer_consents_store_idx on public.customer_consents (store_id);
create index if not exists inventory_items_inventory_idx on public.inventory_count_items (inventory_id);
create index if not exists cash_movements_store_idx on public.cash_movements (store_id, created_at desc);
create index if not exists stock_movements_inventory_idx on public.stock_movements (inventory_id) where inventory_id is not null;
create index if not exists products_supplier_idx on public.products (supplier_id);
create index if not exists product_variants_store_active_idx on public.product_variants (store_id, active);
create index if not exists audit_log_store_action_idx on public.audit_log (store_id, action, created_at desc);
