-- =====================================================================
-- Pedidos (WhatsApp e PDV), itens, histórico de status, pagamentos
-- Reserva: pedidos em rascunho/aguardando pagamento reservam estoque.
-- Ao pagar: baixa o físico (saida_pedido) e libera a reserva.
-- =====================================================================

create type public.order_status as enum (
  'rascunho', 'aguardando_pagamento', 'pago', 'em_separacao', 'conferido', 'embalado', 'enviado', 'entregue', 'cancelado'
);
create type public.order_channel as enum ('pdv', 'whatsapp');
create type public.order_origin as enum ('meta_ads', 'click_to_whatsapp', 'organico', 'indicacao', 'recompra', 'loja_fisica');

create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  number bigint not null default nextval('public.order_number_seq'),
  code text generated always as ('#' || number::text) stored,
  channel public.order_channel not null,
  status public.order_status not null default 'rascunho',
  seller_id uuid references public.profiles (id) on delete set null,
  customer_id uuid references public.customers (id) on delete set null,
  origin public.order_origin not null default 'organico',
  attribution_id uuid references public.attribution (id) on delete set null,
  subtotal_cents bigint not null default 0 check (subtotal_cents >= 0),
  discount_cents bigint not null default 0 check (discount_cents >= 0),
  shipping_cents bigint not null default 0 check (shipping_cents >= 0),
  total_cents bigint not null default 0 check (total_cents >= 0),
  items_count integer not null default 0,
  shipping_type text check (shipping_type is null or shipping_type in ('transportadora', 'correios', 'excursao', 'retirada')),
  shipping_carrier text,
  tracking_code text,
  shipping_address jsonb,
  notes text,
  public_token text not null unique default (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
  commission_rate_bps integer not null default 0,
  commission_cents bigint not null default 0,
  cash_session_id uuid,
  paid_at timestamptz,
  shipped_at timestamptz,
  delivered_at timestamptz,
  canceled_at timestamptz,
  cancel_reason text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index orders_store_number_uq on public.orders (store_id, number);
create index orders_store_status_idx on public.orders (store_id, status);
create index orders_store_paid_idx on public.orders (store_id, paid_at) where paid_at is not null;
create index orders_seller_idx on public.orders (seller_id, paid_at);
create index orders_customer_idx on public.orders (customer_id, paid_at);
create index orders_created_idx on public.orders (store_id, created_at desc);
create trigger trg_orders_updated before update on public.orders
  for each row execute function public.set_updated_at();

alter table public.attribution
  add constraint attribution_order_fk foreign key (order_id) references public.orders (id) on delete set null;

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  ref text not null,
  name text not null,
  color text not null,
  size text not null,
  sku text not null,
  qty integer not null check (qty > 0),
  unit_price_cents bigint not null check (unit_price_cents >= 0),
  closed_grid_qty integer not null default 0,
  total_cents bigint not null check (total_cents >= 0),
  picked_qty integer not null default 0,
  returned_qty integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, variant_id)
);
create index order_items_variant_idx on public.order_items (variant_id);
create index order_items_product_idx on public.order_items (product_id);
create trigger trg_order_items_updated before update on public.order_items
  for each row execute function public.set_updated_at();

-- Custo no momento da venda (restrito: margem só para admin)
create table public.order_item_costs (
  order_item_id uuid primary key references public.order_items (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  unit_cost_cents bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  order_id uuid not null references public.orders (id) on delete cascade,
  from_status public.order_status,
  to_status public.order_status not null,
  user_id uuid references public.profiles (id) on delete set null,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index order_status_history_order_idx on public.order_status_history (order_id, created_at);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  order_id uuid not null references public.orders (id) on delete cascade,
  method text not null check (method in ('pix', 'cartao_credito', 'cartao_debito', 'dinheiro', 'link', 'boleto', 'credito_troca')),
  amount_cents bigint not null check (amount_cents > 0),
  change_cents bigint not null default 0 check (change_cents >= 0),
  installments integer not null default 1,
  proof_path text,
  status text not null default 'confirmado' check (status in ('pendente', 'confirmado', 'estornado')),
  received_by uuid references public.profiles (id) on delete set null,
  cash_session_id uuid,
  paid_at timestamptz not null default now(),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index payments_order_idx on public.payments (order_id);
create index payments_session_idx on public.payments (cash_session_id) where cash_session_id is not null;
create trigger trg_payments_updated before update on public.payments
  for each row execute function public.set_updated_at();

-- =====================================================================
-- Reserva de estoque
-- =====================================================================
create or replace function public.refresh_reserved(p_variants uuid[])
returns void
language sql
security definer
set search_path = public
as $$
  update public.stock_balances b
     set reserved = coalesce((
           select sum(oi.qty)
             from public.order_items oi
             join public.orders o on o.id = oi.order_id
            where oi.variant_id = b.variant_id
              and o.status in ('rascunho', 'aguardando_pagamento')), 0),
         updated_at = now()
   where b.variant_id = any (p_variants);
$$;

-- =====================================================================
-- Precificação no servidor (fonte da verdade): faixa de qtd + grade fechada
-- =====================================================================
create or replace function public.price_ref_lines(p_product uuid, p_lines jsonb)
returns table (variant_id uuid, qty int, unit_price_cents bigint, closed_grid_qty int, total_cents bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_prod public.products;
  v_grid text[];
  v_total_qty int;
  v_base bigint;
  v_grid_price bigint;
begin
  select * into v_prod from public.products where id = p_product;
  select coalesce(g.sizes, '{}') into v_grid from public.size_grids g where g.id = v_prod.grid_id;
  v_grid := coalesce(v_grid, '{}');
  select coalesce(sum((l ->> 'qty')::int), 0) into v_total_qty from jsonb_array_elements(p_lines) l;
  select coalesce((select t.price_cents from public.product_price_tiers t
                    where t.product_id = p_product and v_total_qty >= t.min_qty
                    order by t.min_qty desc limit 1), v_prod.wholesale_price_cents)
    into v_base;
  v_grid_price := round(v_base * (10000 - v_prod.closed_grid_discount_bps) / 10000.0);

  return query
  with lines as (
    select (l ->> 'variant_id')::uuid as variant_id, (l ->> 'qty')::int as qty, v.color, v.size,
           coalesce(v.price_cents, v_base) as base_price
      from jsonb_array_elements(p_lines) l
      join public.product_variants v on v.id = (l ->> 'variant_id')::uuid and v.product_id = p_product
     where (l ->> 'qty')::int > 0
  ),
  per_color as (
    select color,
           case when cardinality(v_grid) = 0 then 0
                else coalesce((select min(coalesce(s.q, 0)) from unnest(v_grid) gs(size)
                               left join (select size, sum(qty) q from lines l2 where l2.color = lc.color group by size) s
                                 on s.size = gs.size), 0)
           end as grids
      from (select distinct color from lines) lc
  )
  select l.variant_id, l.qty,
         case when l.qty = 0 then l.base_price
              else round(((least(l.qty, case when l.size = any (v_grid) then pc.grids else 0 end) * v_grid_price)
                          + ((l.qty - least(l.qty, case when l.size = any (v_grid) then pc.grids else 0 end)) * l.base_price))::numeric / l.qty)::bigint end,
         least(l.qty, case when l.size = any (v_grid) then pc.grids else 0 end)::int,
         ((least(l.qty, case when l.size = any (v_grid) then pc.grids else 0 end) * v_grid_price)
           + ((l.qty - least(l.qty, case when l.size = any (v_grid) then pc.grids else 0 end)) * l.base_price))::bigint
    from lines l
    join per_color pc on pc.color = l.color;
end;
$$;

-- Limite de desconto do usuário atual (bps)
create or replace function public.discount_limit_bps()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(p.discount_limit_bps, (s.discount_limits ->> p.role::text)::int, 0)
    from public.profiles p
    left join public.settings s on s.store_id = p.store_id
   where p.id = auth.uid()
$$;

-- =====================================================================
-- RPC: salvar pedido (cria ou atualiza itens) — valida estoque e reserva
-- p_payload: {
--   id?, channel, customer_id?, origin?, attribution_id?, discount_cents?, shipping_cents?,
--   shipping_type?, notes?, status? ('rascunho'|'aguardando_pagamento'),
--   items: [{variant_id, qty}], manager_override?: bool
-- }
-- =====================================================================
create or replace function public.save_order(p_payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_store uuid := public.auth_store();
  v_role public.app_role := public.auth_role();
  v_id uuid := nullif(p_payload ->> 'id', '')::uuid;
  v_order public.orders;
  v_channel public.order_channel := coalesce(p_payload ->> 'channel', 'whatsapp')::public.order_channel;
  v_status public.order_status := coalesce(p_payload ->> 'status', 'rascunho')::public.order_status;
  v_seller uuid;
  v_old_variants uuid[] := '{}';
  v_new_variants uuid[];
  v_subtotal bigint;
  v_items int;
  v_discount bigint := greatest(coalesce((p_payload ->> 'discount_cents')::bigint, 0), 0);
  v_shipping bigint := greatest(coalesce((p_payload ->> 'shipping_cents')::bigint, 0), 0);
  v_limit int;
  v_settings public.settings;
  r record;
  v_short record;
begin
  perform public.require_role('admin', 'gerente', 'vendedora', 'caixa');
  if v_status not in ('rascunho', 'aguardando_pagamento') then
    raise exception 'Use change_order_status para avançar o pedido';
  end if;

  if v_id is not null then
    select * into v_order from public.orders where id = v_id and store_id = v_store for update;
    if v_order.id is null then raise exception 'Pedido não encontrado'; end if;
    if v_role = 'vendedora' and v_order.seller_id <> auth.uid() then
      raise exception 'Acesso negado' using errcode = '42501';
    end if;
    if v_order.status not in ('rascunho', 'aguardando_pagamento') then
      raise exception 'Pedido já pago não pode ser editado';
    end if;
    select coalesce(array_agg(variant_id), '{}') into v_old_variants from public.order_items where order_id = v_id;
    v_seller := v_order.seller_id;
  else
    v_seller := case when v_role = 'vendedora' then auth.uid()
                     else coalesce(nullif(p_payload ->> 'seller_id', '')::uuid, auth.uid()) end;
    insert into public.orders (store_id, channel, status, seller_id, customer_id, origin, attribution_id, commission_rate_bps)
    values (v_store, v_channel, 'rascunho', v_seller,
            nullif(p_payload ->> 'customer_id', '')::uuid,
            coalesce(nullif(p_payload ->> 'origin', ''), 'organico')::public.order_origin,
            nullif(p_payload ->> 'attribution_id', '')::uuid,
            coalesce((select commission_rate_bps from public.profiles where id = v_seller and role = 'vendedora'), 0))
    returning * into v_order;
    v_id := v_order.id;
    insert into public.order_status_history (store_id, order_id, from_status, to_status, user_id)
    values (v_store, v_id, null, 'rascunho', auth.uid());
  end if;

  -- cliente precisa ser visível ao usuário (vendedora só as dela)
  if nullif(p_payload ->> 'customer_id', '') is not null and v_role = 'vendedora' then
    if not exists (select 1 from public.customers where id = (p_payload ->> 'customer_id')::uuid and seller_id = auth.uid()) then
      raise exception 'Cliente não pertence a esta vendedora' using errcode = '42501';
    end if;
  end if;

  -- substitui os itens
  delete from public.order_items where order_id = v_id;

  for r in
    select v.product_id, jsonb_agg(jsonb_build_object('variant_id', v.id, 'qty', (i ->> 'qty')::int)) as lines
      from jsonb_array_elements(coalesce(p_payload -> 'items', '[]'::jsonb)) i
      join public.product_variants v on v.id = (i ->> 'variant_id')::uuid and v.store_id = v_store
     where (i ->> 'qty')::int > 0
     group by v.product_id
  loop
    insert into public.order_items (store_id, order_id, product_id, variant_id, ref, name, color, size, sku, qty,
                                    unit_price_cents, closed_grid_qty, total_cents)
    select v_store, v_id, p.id, v.id, p.ref, p.name, v.color, v.size, v.sku, pr.qty, pr.unit_price_cents,
           pr.closed_grid_qty, pr.total_cents
      from public.price_ref_lines(r.product_id, r.lines) pr
      join public.product_variants v on v.id = pr.variant_id
      join public.products p on p.id = v.product_id;
  end loop;

  select coalesce(array_agg(variant_id), '{}'), coalesce(sum(total_cents), 0), coalesce(sum(qty), 0)
    into v_new_variants, v_subtotal, v_items
    from public.order_items where order_id = v_id;

  -- trava saldos envolvidos (evita corrida entre pedidos) e recalcula reservas
  perform 1 from public.stock_balances where variant_id = any (v_old_variants || v_new_variants) order by variant_id for update;
  perform public.refresh_reserved(v_old_variants || v_new_variants);
  select oi.sku, -b.available as missing
    into v_short
    from public.order_items oi
    join public.stock_balances b on b.variant_id = oi.variant_id
   where oi.order_id = v_id and b.available < 0
   limit 1;
  if v_short.sku is not null then
    raise exception 'Estoque insuficiente para % (faltam % peças)', v_short.sku, v_short.missing using errcode = 'P0001';
  end if;

  -- desconto com limite por perfil
  v_discount := least(v_discount, v_subtotal);
  v_limit := public.discount_limit_bps();
  if v_subtotal > 0 and v_discount * 10000 > v_subtotal::numeric * v_limit then
    if coalesce((p_payload ->> 'manager_override')::boolean, false) and public.is_manager() then
      null;
    elsif coalesce((p_payload ->> 'manager_approved_by')::uuid, null) is not null then
      -- aprovação por senha do gerente validada no servidor (Server Action) antes de chegar aqui
      perform public.audit(v_store, 'desconto_acima_limite', 'orders', v_id, jsonb_build_object(
        'desconto', v_discount, 'subtotal', v_subtotal, 'limite_bps', v_limit,
        'aprovado_por', p_payload ->> 'manager_approved_by'));
    else
      raise exception 'Desconto acima do limite do seu perfil (%%%). Peça aprovação do gerente.', round(v_limit / 100.0, 1)
        using errcode = 'P0002';
    end if;
  end if;

  -- pedido mínimo (só para WhatsApp ao sair do rascunho)
  select * into v_settings from public.settings where store_id = v_store;
  if v_channel = 'whatsapp' and v_status = 'aguardando_pagamento' and v_settings.id is not null then
    if not (
      (v_settings.min_order_pieces <= 0 and v_settings.min_order_value_cents <= 0)
      or (v_settings.min_order_mode = 'any' and (
            (v_settings.min_order_pieces > 0 and v_items >= v_settings.min_order_pieces)
         or (v_settings.min_order_value_cents > 0 and v_subtotal - v_discount >= v_settings.min_order_value_cents)))
      or (v_settings.min_order_mode = 'all'
          and v_items >= v_settings.min_order_pieces
          and v_subtotal - v_discount >= v_settings.min_order_value_cents)
    ) then
      raise exception 'Pedido mínimo não atingido (% peças / R$ %)', v_settings.min_order_pieces,
        to_char(v_settings.min_order_value_cents / 100.0, 'FM999G999D00') using errcode = 'P0003';
    end if;
  end if;

  update public.orders set
    customer_id = coalesce(nullif(p_payload ->> 'customer_id', '')::uuid, customer_id),
    origin = coalesce(nullif(p_payload ->> 'origin', '')::public.order_origin, origin),
    attribution_id = coalesce(nullif(p_payload ->> 'attribution_id', '')::uuid, attribution_id),
    shipping_type = coalesce(nullif(p_payload ->> 'shipping_type', ''), shipping_type),
    shipping_address = coalesce(p_payload -> 'shipping_address', shipping_address),
    notes = coalesce(p_payload ->> 'notes', notes),
    subtotal_cents = v_subtotal,
    discount_cents = v_discount,
    shipping_cents = v_shipping,
    total_cents = v_subtotal - v_discount + v_shipping,
    items_count = v_items,
    status = v_status
  where id = v_id;

  if v_order.status <> v_status then
    insert into public.order_status_history (store_id, order_id, from_status, to_status, user_id)
    values (v_store, v_id, v_order.status, v_status, auth.uid());
  end if;

  return v_id;
end;
$$;

-- =====================================================================
-- RPC: mudar status (kanban). Pagar baixa estoque; cancelar libera/estorna.
-- =====================================================================
create or replace function public.change_order_status(
  p_order uuid,
  p_to public.order_status,
  p_note text default null,
  p_tracking text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_store uuid := public.auth_store();
  v_role public.app_role := public.auth_role();
  v_o public.orders;
  v_flow public.order_status[] := array['rascunho', 'aguardando_pagamento', 'pago', 'em_separacao', 'conferido', 'embalado', 'enviado', 'entregue']::public.order_status[];
  v_i int;
  v_j int;
  v_variants uuid[];
  v_paid_sum bigint;
begin
  select * into v_o from public.orders where id = p_order and store_id = v_store for update;
  if v_o.id is null then raise exception 'Pedido não encontrado'; end if;

  -- permissões por perfil
  if v_role is null then raise exception 'Acesso negado' using errcode = '42501'; end if;
  if v_role = 'vendedora' and (v_o.seller_id <> auth.uid() or p_to not in ('rascunho', 'aguardando_pagamento', 'pago', 'cancelado')) then
    raise exception 'Acesso negado' using errcode = '42501';
  end if;
  if v_role = 'estoque' and p_to not in ('em_separacao', 'conferido', 'embalado', 'enviado', 'entregue') then
    raise exception 'Acesso negado' using errcode = '42501';
  end if;
  if v_role = 'caixa' and v_o.channel <> 'pdv' then
    raise exception 'Acesso negado' using errcode = '42501';
  end if;
  if v_role = 'vendedora' and v_o.status not in ('rascunho', 'aguardando_pagamento') and p_to = 'cancelado' then
    raise exception 'Pedido pago só pode ser cancelado pela gerência' using errcode = '42501';
  end if;

  if v_o.status = p_to then return; end if;
  if v_o.status in ('cancelado', 'entregue') then raise exception 'Pedido finalizado'; end if;

  v_i := array_position(v_flow, v_o.status);
  v_j := array_position(v_flow, p_to);
  if p_to = 'cancelado' then
    if v_o.status in ('enviado', 'entregue') then raise exception 'Pedido já enviado: registre uma devolução'; end if;
  elsif v_j is null or not (v_j = v_i + 1 or (v_j = v_i - 1 and (v_i >= 4 or v_i = 2)) or (v_j > v_i and public.is_manager())
                            or (v_o.channel = 'pdv' and p_to = 'pago')) then
    raise exception 'Transição inválida: % → %', v_o.status, p_to;
  end if;

  select coalesce(array_agg(variant_id), '{}') into v_variants from public.order_items where order_id = p_order;

  -- pagamento: baixa estoque
  if p_to = 'pago' or (v_j is not null and v_j >= 3 and v_i < 3) then
    if v_o.items_count = 0 then raise exception 'Pedido sem itens'; end if;
    if v_o.customer_id is null and v_o.channel = 'whatsapp' then raise exception 'Informe a cliente antes de confirmar o pagamento'; end if;
    select coalesce(sum(amount_cents - change_cents), 0) into v_paid_sum from public.payments
      where order_id = p_order and status = 'confirmado';
    if v_paid_sum < v_o.total_cents then
      raise exception 'Pagamento registrado (R$ %) menor que o total (R$ %)',
        to_char(v_paid_sum / 100.0, 'FM999G999D00'), to_char(v_o.total_cents / 100.0, 'FM999G999D00') using errcode = 'P0004';
    end if;
    insert into public.stock_movements (store_id, variant_id, type, qty, origin, reference, order_id, user_id)
    select v_store, oi.variant_id, case when v_o.channel = 'pdv' then 'saida_pdv' else 'saida_pedido' end::public.movement_type,
           -oi.qty, case when v_o.channel = 'pdv' then 'pdv' else 'pedido' end, v_o.code, p_order, auth.uid()
      from public.order_items oi where oi.order_id = p_order;
    insert into public.order_item_costs (order_item_id, store_id, unit_cost_cents)
    select oi.id, v_store, public.variant_cost(oi.variant_id) from public.order_items oi where oi.order_id = p_order
    on conflict (order_item_id) do nothing;
    update public.orders set paid_at = coalesce(paid_at, now()),
      commission_cents = round((total_cents - shipping_cents) * commission_rate_bps / 10000.0)
      where id = p_order;
    update public.customers c set
      first_order_at = coalesce(c.first_order_at, now()),
      last_order_at = now()
      where c.id = v_o.customer_id;
  end if;

  -- cancelamento
  if p_to = 'cancelado' then
    if v_o.paid_at is not null then
      insert into public.stock_movements (store_id, variant_id, type, qty, origin, reference, order_id, user_id, note)
      select v_store, oi.variant_id, 'entrada_cancelamento', oi.qty, 'pedido', v_o.code, p_order, auth.uid(), p_note
        from public.order_items oi where oi.order_id = p_order;
      update public.payments set status = 'estornado' where order_id = p_order and status = 'confirmado';
    end if;
    update public.orders set canceled_at = now(), cancel_reason = p_note, commission_cents = 0 where id = p_order;
    perform public.audit(v_store, 'pedido_cancelado', 'orders', p_order,
      jsonb_build_object('codigo', v_o.code, 'status_anterior', v_o.status, 'motivo', p_note, 'total', v_o.total_cents));
  end if;

  if p_to = 'enviado' then
    update public.orders set shipped_at = now(), tracking_code = coalesce(p_tracking, tracking_code) where id = p_order;
  end if;
  if p_to = 'entregue' then
    update public.orders set delivered_at = now() where id = p_order;
  end if;

  update public.orders set status = p_to where id = p_order;
  insert into public.order_status_history (store_id, order_id, from_status, to_status, user_id, note)
  values (v_store, p_order, v_o.status, p_to, auth.uid(), p_note);

  perform public.refresh_reserved(v_variants);
end;
$$;

-- =====================================================================
-- RPC: registrar pagamento
-- =====================================================================
create or replace function public.add_payment(
  p_order uuid,
  p_method text,
  p_amount_cents bigint,
  p_proof_path text default null,
  p_installments int default 1,
  p_change_cents bigint default 0
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_store uuid := public.auth_store();
  v_o public.orders;
  v_id uuid;
begin
  perform public.require_role('admin', 'gerente', 'vendedora', 'caixa');
  select * into v_o from public.orders where id = p_order and store_id = v_store;
  if v_o.id is null then raise exception 'Pedido não encontrado'; end if;
  if public.auth_role() = 'vendedora' and v_o.seller_id <> auth.uid() then raise exception 'Acesso negado' using errcode = '42501'; end if;
  if v_o.status in ('cancelado') then raise exception 'Pedido cancelado'; end if;
  insert into public.payments (store_id, order_id, method, amount_cents, proof_path, installments, change_cents, received_by, cash_session_id)
  values (v_store, p_order, p_method, p_amount_cents, p_proof_path, greatest(p_installments, 1), greatest(p_change_cents, 0), auth.uid(),
          (select id from public.cash_sessions_open_for(auth.uid())))
  returning id into v_id;
  return v_id;
end;
$$;

-- =====================================================================
-- RPC: atualizar frete/rastreio (expedição)
-- =====================================================================
create or replace function public.update_order_shipping(
  p_order uuid, p_shipping_type text, p_shipping_cents bigint, p_carrier text, p_tracking text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_store uuid := public.auth_store();
  v_o public.orders;
begin
  perform public.require_role('admin', 'gerente', 'vendedora', 'estoque');
  select * into v_o from public.orders where id = p_order and store_id = v_store for update;
  if v_o.id is null then raise exception 'Pedido não encontrado'; end if;
  if public.auth_role() = 'vendedora' and v_o.seller_id <> auth.uid() then raise exception 'Acesso negado' using errcode = '42501'; end if;
  update public.orders set
    shipping_type = coalesce(p_shipping_type, shipping_type),
    shipping_carrier = coalesce(p_carrier, shipping_carrier),
    tracking_code = coalesce(p_tracking, tracking_code),
    shipping_cents = case when status in ('rascunho', 'aguardando_pagamento') then coalesce(p_shipping_cents, shipping_cents) else shipping_cents end,
    total_cents = case when status in ('rascunho', 'aguardando_pagamento') then subtotal_cents - discount_cents + coalesce(p_shipping_cents, shipping_cents) else total_cents end
  where id = p_order;
end;
$$;

-- =====================================================================
-- RPC: conferência por bipagem (expedição)
-- =====================================================================
create or replace function public.pick_item(p_order uuid, p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_store uuid := public.auth_store();
  v_item public.order_items;
begin
  perform public.require_role('admin', 'gerente', 'estoque');
  select oi.* into v_item
    from public.order_items oi
    join public.product_variants v on v.id = oi.variant_id
   where oi.order_id = p_order and oi.store_id = v_store and (v.ean = p_code or v.sku = upper(p_code))
   limit 1;
  if v_item.id is null then
    return jsonb_build_object('result', 'not_in_order', 'code', p_code);
  end if;
  if v_item.picked_qty >= v_item.qty then
    return jsonb_build_object('result', 'excess', 'sku', v_item.sku, 'picked', v_item.picked_qty, 'qty', v_item.qty);
  end if;
  update public.order_items set picked_qty = picked_qty + 1 where id = v_item.id;
  return jsonb_build_object('result', 'ok', 'sku', v_item.sku, 'picked', v_item.picked_qty + 1, 'qty', v_item.qty,
    'complete', not exists (select 1 from public.order_items where order_id = p_order and picked_qty < qty));
end;
$$;

create or replace function public.reset_picking(p_order uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.require_role('admin', 'gerente', 'estoque');
  update public.order_items set picked_qty = 0 where order_id = p_order and store_id = public.auth_store();
end;
$$;

-- =====================================================================
-- Link público do pedido (sem login) — devolve só o resumo
-- =====================================================================
create or replace function public.get_public_order(p_token text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'code', o.code,
    'status', o.status,
    'created_at', o.created_at,
    'paid_at', o.paid_at,
    'customer', c.name,
    'seller', p.full_name,
    'seller_phone', p.phone,
    'subtotal_cents', o.subtotal_cents,
    'discount_cents', o.discount_cents,
    'shipping_cents', o.shipping_cents,
    'total_cents', o.total_cents,
    'items_count', o.items_count,
    'shipping_type', o.shipping_type,
    'tracking_code', o.tracking_code,
    'store', jsonb_build_object('name', s.name, 'phone', s.phone),
    'pix_key', st.pix_key,
    'payment_instructions', st.payment_instructions,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'ref', oi.ref, 'name', oi.name, 'color', oi.color, 'size', oi.size, 'qty', oi.qty,
        'unit_price_cents', oi.unit_price_cents, 'total_cents', oi.total_cents,
        'image', pr.cover_image_url) order by oi.ref, oi.color, oi.size)
      from public.order_items oi join public.products pr on pr.id = oi.product_id
      where oi.order_id = o.id), '[]'::jsonb)
  )
  from public.orders o
  join public.stores s on s.id = o.store_id
  left join public.settings st on st.store_id = o.store_id
  left join public.customers c on c.id = o.customer_id
  left join public.profiles p on p.id = o.seller_id
  where o.public_token = p_token and length(p_token) >= 24 and o.status <> 'cancelado'
$$;
grant execute on function public.get_public_order(text) to anon, authenticated;

-- =====================================================================
-- RLS
-- =====================================================================
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_item_costs enable row level security;
alter table public.order_status_history enable row level security;
alter table public.payments enable row level security;

create or replace function public.can_see_order(p_seller uuid, p_channel public.order_channel, p_status public.order_status)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case public.auth_role()
    when 'admin' then true
    when 'gerente' then true
    when 'vendedora' then p_seller = auth.uid()
    when 'caixa' then p_channel = 'pdv'
    when 'estoque' then p_status not in ('rascunho', 'aguardando_pagamento')
    else false end
$$;

create or replace function public.can_see_order_id(p_order uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.orders o
     where o.id = p_order and o.store_id = public.auth_store()
       and public.can_see_order(o.seller_id, o.channel, o.status))
$$;

create policy orders_select on public.orders for select to authenticated
  using (store_id = (select public.auth_store()) and public.can_see_order(seller_id, channel, status));
-- escrita direta só para campos simples por gestão; fluxo principal via RPC
create policy orders_update_manager on public.orders for update to authenticated
  using (store_id = (select public.auth_store()) and (select public.is_manager()))
  with check (store_id = (select public.auth_store()));

create policy order_items_select on public.order_items for select to authenticated
  using (store_id = (select public.auth_store()) and public.can_see_order_id(order_id));

create policy order_item_costs_select on public.order_item_costs for select to authenticated
  using (store_id = (select public.auth_store()) and (select public.has_role('admin')));

create policy order_status_history_select on public.order_status_history for select to authenticated
  using (store_id = (select public.auth_store()) and public.can_see_order_id(order_id));

create policy payments_select on public.payments for select to authenticated
  using (store_id = (select public.auth_store()) and public.can_see_order_id(order_id));
