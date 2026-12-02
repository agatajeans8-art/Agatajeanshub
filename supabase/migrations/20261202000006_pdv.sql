-- =====================================================================
-- PDV: sessões de caixa, sangria/suprimento, venda atômica, trocas/devoluções
-- =====================================================================

create table public.cash_sessions (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  opened_by uuid not null references public.profiles (id),
  opened_at timestamptz not null default now(),
  opening_cents bigint not null default 0 check (opening_cents >= 0),
  closed_by uuid references public.profiles (id),
  closed_at timestamptz,
  counted_cents bigint,
  expected_cents bigint,
  difference_cents bigint,
  status text not null default 'aberto' check (status in ('aberto', 'fechado')),
  notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index cash_sessions_one_open_per_user on public.cash_sessions (opened_by) where status = 'aberto';
create index cash_sessions_store_idx on public.cash_sessions (store_id, opened_at desc);
create trigger trg_cash_sessions_updated before update on public.cash_sessions
  for each row execute function public.set_updated_at();

create table public.cash_movements (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  session_id uuid not null references public.cash_sessions (id) on delete cascade,
  type text not null check (type in ('sangria', 'suprimento', 'devolucao')),
  amount_cents bigint not null check (amount_cents > 0),
  note text,
  user_id uuid references public.profiles (id) on delete set null,
  order_id uuid references public.orders (id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index cash_movements_session_idx on public.cash_movements (session_id);
create trigger trg_cash_movements_updated before update on public.cash_movements
  for each row execute function public.set_updated_at();

alter table public.orders add constraint orders_cash_session_fk foreign key (cash_session_id) references public.cash_sessions (id) on delete set null;
alter table public.payments add constraint payments_cash_session_fk foreign key (cash_session_id) references public.cash_sessions (id) on delete set null;

create or replace function public.cash_sessions_open_for(p_user uuid)
returns setof public.cash_sessions
language sql
stable
security definer
set search_path = public
as $$
  select * from public.cash_sessions where opened_by = p_user and status = 'aberto' limit 1
$$;

create or replace function public.open_cash_session(p_opening_cents bigint, p_notes text default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare v_id uuid;
begin
  perform public.require_role('admin', 'gerente', 'caixa');
  if exists (select 1 from public.cash_sessions where opened_by = auth.uid() and status = 'aberto') then
    raise exception 'Você já tem um caixa aberto';
  end if;
  insert into public.cash_sessions (store_id, opened_by, opening_cents, notes)
  values (public.auth_store(), auth.uid(), greatest(p_opening_cents, 0), p_notes)
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.add_cash_movement(p_type text, p_amount_cents bigint, p_note text default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_s public.cash_sessions;
  v_id uuid;
begin
  perform public.require_role('admin', 'gerente', 'caixa');
  select * into v_s from public.cash_sessions_open_for(auth.uid());
  if v_s.id is null then raise exception 'Abra o caixa primeiro'; end if;
  if p_type not in ('sangria', 'suprimento') then raise exception 'Tipo inválido'; end if;
  insert into public.cash_movements (store_id, session_id, type, amount_cents, note, user_id)
  values (v_s.store_id, v_s.id, p_type, p_amount_cents, p_note, auth.uid())
  returning id into v_id;
  return v_id;
end;
$$;

-- Relatório da sessão (por forma de pagamento + dinheiro esperado)
create or replace function public.cash_session_report(p_session uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_s public.cash_sessions;
  v_by_method jsonb;
  v_cash_sales bigint;
  v_sangria bigint;
  v_suprimento bigint;
  v_refunds bigint;
  v_orders int;
  v_total bigint;
begin
  select * into v_s from public.cash_sessions where id = p_session and store_id = public.auth_store();
  if v_s.id is null then raise exception 'Sessão não encontrada'; end if;
  if not (public.is_manager() or v_s.opened_by = auth.uid()) then raise exception 'Acesso negado' using errcode = '42501'; end if;

  select coalesce(jsonb_object_agg(method, total), '{}'::jsonb) into v_by_method from (
    select p.method, sum(p.amount_cents - p.change_cents) total
      from public.payments p where p.cash_session_id = p_session and p.status = 'confirmado'
     group by p.method) t;
  select coalesce(sum(amount_cents - change_cents), 0) into v_cash_sales
    from public.payments where cash_session_id = p_session and status = 'confirmado' and method = 'dinheiro';
  select coalesce(sum(amount_cents) filter (where type = 'sangria'), 0),
         coalesce(sum(amount_cents) filter (where type = 'suprimento'), 0),
         coalesce(sum(amount_cents) filter (where type = 'devolucao'), 0)
    into v_sangria, v_suprimento, v_refunds
    from public.cash_movements where session_id = p_session;
  select count(*), coalesce(sum(total_cents), 0) into v_orders, v_total
    from public.orders where cash_session_id = p_session and status <> 'cancelado';

  return jsonb_build_object(
    'session_id', v_s.id, 'status', v_s.status, 'opened_at', v_s.opened_at, 'closed_at', v_s.closed_at,
    'opening_cents', v_s.opening_cents, 'by_method', v_by_method,
    'cash_sales_cents', v_cash_sales, 'sangria_cents', v_sangria, 'suprimento_cents', v_suprimento,
    'refunds_cents', v_refunds,
    'expected_cash_cents', v_s.opening_cents + v_suprimento - v_sangria + v_cash_sales - v_refunds,
    'counted_cents', v_s.counted_cents, 'difference_cents', v_s.difference_cents,
    'orders', v_orders, 'total_cents', v_total);
end;
$$;

create or replace function public.close_cash_session(p_counted_cents bigint, p_notes text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_s public.cash_sessions;
  v_rep jsonb;
  v_expected bigint;
begin
  perform public.require_role('admin', 'gerente', 'caixa');
  select * into v_s from public.cash_sessions_open_for(auth.uid());
  if v_s.id is null then raise exception 'Nenhum caixa aberto'; end if;
  v_rep := public.cash_session_report(v_s.id);
  v_expected := (v_rep ->> 'expected_cash_cents')::bigint;
  update public.cash_sessions set
    status = 'fechado', closed_at = now(), closed_by = auth.uid(),
    counted_cents = p_counted_cents, expected_cents = v_expected,
    difference_cents = p_counted_cents - v_expected,
    notes = coalesce(p_notes, notes)
  where id = v_s.id;
  if p_counted_cents <> v_expected then
    perform public.audit(v_s.store_id, 'caixa_diferenca', 'cash_sessions', v_s.id,
      jsonb_build_object('esperado', v_expected, 'contado', p_counted_cents));
  end if;
  return public.cash_session_report(v_s.id);
end;
$$;

-- =====================================================================
-- Venda no PDV (atômica)
-- p_payload: { customer_id?, seller_id?, items:[{variant_id,qty}], discount_cents?, manager_approved_by?,
--              payments:[{method, amount_cents, change_cents?, installments?}] }
-- =====================================================================
create or replace function public.pdv_sale(p_payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session public.cash_sessions;
  v_order uuid;
  v_total bigint;
  v_paid bigint := 0;
  pay jsonb;
  v_store uuid := public.auth_store();
begin
  perform public.require_role('admin', 'gerente', 'caixa');
  select * into v_session from public.cash_sessions_open_for(auth.uid());
  if v_session.id is null then raise exception 'Abra o caixa antes de vender'; end if;

  v_order := public.save_order(jsonb_build_object(
    'channel', 'pdv',
    'customer_id', p_payload ->> 'customer_id',
    'seller_id', p_payload ->> 'seller_id',
    'origin', 'loja_fisica',
    'discount_cents', coalesce((p_payload ->> 'discount_cents')::bigint, 0),
    'manager_approved_by', p_payload ->> 'manager_approved_by',
    'items', p_payload -> 'items'));

  update public.orders set cash_session_id = v_session.id where id = v_order;
  select total_cents into v_total from public.orders where id = v_order;

  for pay in select * from jsonb_array_elements(coalesce(p_payload -> 'payments', '[]'::jsonb)) loop
    if (pay ->> 'method') = 'dinheiro' then
      null;
    elsif coalesce((pay ->> 'change_cents')::bigint, 0) > 0 then
      raise exception 'Troco só em dinheiro';
    end if;
    insert into public.payments (store_id, order_id, method, amount_cents, change_cents, installments, received_by, cash_session_id)
    values (v_store, v_order, pay ->> 'method', (pay ->> 'amount_cents')::bigint,
            coalesce((pay ->> 'change_cents')::bigint, 0), coalesce((pay ->> 'installments')::int, 1), auth.uid(), v_session.id);
    v_paid := v_paid + (pay ->> 'amount_cents')::bigint - coalesce((pay ->> 'change_cents')::bigint, 0);
  end loop;

  if v_paid <> v_total then
    raise exception 'Soma dos pagamentos (R$ %) diferente do total (R$ %)',
      to_char(v_paid / 100.0, 'FM999G999D00'), to_char(v_total / 100.0, 'FM999G999D00') using errcode = 'P0004';
  end if;

  perform public.change_order_status(v_order, 'pago');
  update public.orders set status = 'entregue', delivered_at = now() where id = v_order;
  insert into public.order_status_history (store_id, order_id, from_status, to_status, user_id, note)
  values (v_store, v_order, 'pago', 'entregue', auth.uid(), 'Venda no balcão');
  return v_order;
end;
$$;

-- =====================================================================
-- Troca / devolução: peças voltam ao estoque.
-- p_mode: 'troca' (gera crédito para nova venda) | 'devolucao' (reembolso)
-- Retorna o valor em centavos (crédito ou reembolso).
-- =====================================================================
create or replace function public.register_return(
  p_order uuid,
  p_items jsonb, -- [{variant_id, qty}]
  p_mode text,
  p_refund_method text default null,
  p_note text default null
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_store uuid := public.auth_store();
  v_o public.orders;
  it jsonb;
  v_item public.order_items;
  v_qty int;
  v_value bigint := 0;
  v_factor numeric;
  v_session public.cash_sessions;
begin
  perform public.require_role('admin', 'gerente', 'caixa');
  if p_mode not in ('troca', 'devolucao') then raise exception 'Modo inválido'; end if;
  select * into v_o from public.orders where id = p_order and store_id = v_store for update;
  if v_o.id is null or v_o.paid_at is null or v_o.status = 'cancelado' then raise exception 'Pedido não elegível'; end if;
  v_factor := case when v_o.subtotal_cents > 0 then (v_o.subtotal_cents - v_o.discount_cents)::numeric / v_o.subtotal_cents else 1 end;

  for it in select * from jsonb_array_elements(p_items) loop
    v_qty := (it ->> 'qty')::int;
    continue when v_qty <= 0;
    select * into v_item from public.order_items where order_id = p_order and variant_id = (it ->> 'variant_id')::uuid for update;
    if v_item.id is null then raise exception 'Peça não pertence ao pedido'; end if;
    if v_item.returned_qty + v_qty > v_item.qty then raise exception 'Quantidade maior que a vendida para %', v_item.sku; end if;
    update public.order_items set returned_qty = returned_qty + v_qty where id = v_item.id;
    insert into public.stock_movements (store_id, variant_id, type, qty, origin, reference, order_id, user_id, note)
    values (v_store, v_item.variant_id, case when p_mode = 'troca' then 'entrada_troca' else 'entrada_devolucao' end::public.movement_type,
            v_qty, case when p_mode = 'troca' then 'troca' else 'devolucao' end, v_o.code, p_order, auth.uid(), p_note);
    v_value := v_value + round(v_item.unit_price_cents * v_qty * v_factor);
  end loop;

  if p_mode = 'devolucao' and p_refund_method = 'dinheiro' then
    select * into v_session from public.cash_sessions_open_for(auth.uid());
    if v_session.id is null then raise exception 'Abra o caixa para devolver em dinheiro'; end if;
    insert into public.cash_movements (store_id, session_id, type, amount_cents, note, user_id, order_id)
    values (v_store, v_session.id, 'devolucao', v_value, coalesce(p_note, 'Devolução ' || v_o.code), auth.uid(), p_order);
  end if;

  perform public.audit(v_store, 'pdv_' || p_mode, 'orders', p_order,
    jsonb_build_object('itens', p_items, 'valor', v_value, 'reembolso', p_refund_method, 'nota', p_note));
  return v_value;
end;
$$;

-- =====================================================================
-- RLS
-- =====================================================================
alter table public.cash_sessions enable row level security;
alter table public.cash_movements enable row level security;

create policy cash_sessions_select on public.cash_sessions for select to authenticated
  using (store_id = (select public.auth_store()) and ((select public.is_manager()) or opened_by = auth.uid()));
create policy cash_movements_select on public.cash_movements for select to authenticated
  using (store_id = (select public.auth_store()) and ((select public.is_manager()) or exists (
    select 1 from public.cash_sessions s where s.id = session_id and s.opened_by = auth.uid())));
