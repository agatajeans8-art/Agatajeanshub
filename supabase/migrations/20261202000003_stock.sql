-- =====================================================================
-- Estoque: ledger imutável de movimentações + saldo por trigger + inventário
-- Disponível = físico − reservado.
-- =====================================================================

create type public.movement_type as enum (
  'entrada_compra',        -- compra de fornecedor (NF)
  'entrada_faccao',        -- retorno de facção / produção própria
  'entrada_devolucao',     -- devolução de cliente
  'entrada_troca',         -- peça que volta numa troca
  'entrada_cancelamento',  -- pedido pago cancelado antes do envio
  'entrada_ajuste',        -- ajuste de inventário (+)
  'saida_pdv',             -- venda no PDV
  'saida_pedido',          -- pedido do WhatsApp pago
  'saida_troca',           -- peça que sai numa troca
  'saida_avaria',
  'saida_ajuste',          -- ajuste de inventário (−)
  'saida_brinde'
);

create table public.stock_balances (
  variant_id uuid primary key references public.product_variants (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  on_hand integer not null default 0,
  reserved integer not null default 0 check (reserved >= 0),
  available integer generated always as (on_hand - reserved) stored,
  last_in_at timestamptz,
  last_out_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index stock_balances_store_idx on public.stock_balances (store_id);

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  type public.movement_type not null,
  qty integer not null check (qty <> 0),
  origin text not null default 'ajuste' check (origin in ('nf', 'faccao', 'pedido', 'pdv', 'ajuste', 'inventario', 'troca', 'devolucao', 'outro')),
  reference text,          -- nº NF, nº pedido, etc.
  order_id uuid,
  inventory_id uuid,
  unit_cost_cents bigint,  -- só em entradas de compra (não exposto a vendedora/caixa: tabela restrita)
  note text,
  user_id uuid references public.profiles (id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index stock_movements_variant_idx on public.stock_movements (variant_id, created_at desc);
create index stock_movements_store_created_idx on public.stock_movements (store_id, created_at desc);
create index stock_movements_order_idx on public.stock_movements (order_id) where order_id is not null;

-- Sinal coerente com o tipo
create or replace function public.check_movement_sign()
returns trigger
language plpgsql
as $$
begin
  if (new.type::text like 'entrada_%' and new.qty < 0) or (new.type::text like 'saida_%' and new.qty > 0) then
    raise exception 'Quantidade com sinal incompatível com o tipo %', new.type;
  end if;
  return new;
end;
$$;
create trigger trg_movement_sign before insert on public.stock_movements
  for each row execute function public.check_movement_sign();

-- Ledger imutável
create or replace function public.forbid_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'Registro imutável: crie uma movimentação de ajuste em vez de alterar/apagar';
end;
$$;
create trigger trg_movements_immutable before update or delete on public.stock_movements
  for each row when (current_setting('app.allow_ledger_purge', true) is distinct from 'on')
  execute function public.forbid_mutation();

-- Saldo atualizado por trigger
create or replace function public.apply_movement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.stock_balances as b (variant_id, store_id, on_hand, last_in_at, last_out_at)
  values (new.variant_id, new.store_id, new.qty,
          case when new.qty > 0 then new.created_at end,
          case when new.qty < 0 then new.created_at end)
  on conflict (variant_id) do update
    set on_hand = b.on_hand + excluded.on_hand,
        last_in_at = coalesce(excluded.last_in_at, b.last_in_at),
        last_out_at = coalesce(excluded.last_out_at, b.last_out_at),
        updated_at = now();
  return new;
end;
$$;
create trigger trg_apply_movement after insert on public.stock_movements
  for each row execute function public.apply_movement();

create trigger trg_stock_balances_updated before update on public.stock_balances
  for each row execute function public.set_updated_at();

-- Cria saldo zerado para toda variação nova
create or replace function public.init_balance()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.stock_balances (variant_id, store_id) values (new.id, new.store_id)
  on conflict do nothing;
  return new;
end;
$$;
create trigger trg_variant_init_balance after insert on public.product_variants
  for each row execute function public.init_balance();

-- ---------- RPC: lançamento de movimentações em lote ----------
-- p_items: [{ "variant_id": uuid, "qty": int (positivo), "unit_cost_cents": int? }]
create or replace function public.register_stock_movements(
  p_type public.movement_type,
  p_items jsonb,
  p_origin text default null,
  p_reference text default null,
  p_note text default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_store uuid := public.auth_store();
  v_sign int := case when p_type::text like 'entrada_%' then 1 else -1 end;
  v_count int := 0;
  it jsonb;
  v_variant uuid;
  v_qty int;
begin
  perform public.require_role('admin', 'gerente', 'estoque');
  if p_type in ('entrada_ajuste', 'saida_ajuste') and not public.is_manager() then
    raise exception 'Ajuste manual exige gerente ou admin' using errcode = '42501';
  end if;
  for it in select * from jsonb_array_elements(p_items) loop
    v_variant := (it ->> 'variant_id')::uuid;
    v_qty := abs((it ->> 'qty')::int);
    continue when v_qty = 0;
    if not exists (select 1 from public.product_variants where id = v_variant and store_id = v_store) then
      raise exception 'Variação não encontrada nesta loja';
    end if;
    insert into public.stock_movements (store_id, variant_id, type, qty, origin, reference, note, user_id, unit_cost_cents)
    values (v_store, v_variant, p_type, v_sign * v_qty,
            coalesce(p_origin, case
              when p_type = 'entrada_compra' then 'nf'
              when p_type = 'entrada_faccao' then 'faccao'
              when p_type in ('entrada_devolucao') then 'devolucao'
              when p_type in ('entrada_troca', 'saida_troca') then 'troca'
              else 'ajuste' end),
            p_reference, p_note, auth.uid(), nullif(it ->> 'unit_cost_cents', '')::bigint);
    v_count := v_count + 1;
  end loop;
  if p_type in ('entrada_ajuste', 'saida_ajuste', 'saida_avaria', 'saida_brinde') then
    perform public.audit(v_store, 'estoque_' || p_type::text, 'stock_movements', null,
      jsonb_build_object('itens', p_items, 'nota', p_note, 'referencia', p_reference));
  end if;
  return v_count;
end;
$$;

-- ---------- inventário ----------
create table public.inventory_counts (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  status text not null default 'aberto' check (status in ('aberto', 'em_aprovacao', 'aprovado', 'cancelado')),
  scope jsonb not null default '{}'::jsonb, -- filtros (categoria, REF…)
  created_by uuid references public.profiles (id) on delete set null,
  approved_by uuid references public.profiles (id) on delete set null,
  approved_at timestamptz,
  note text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inventory_count_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  inventory_id uuid not null references public.inventory_counts (id) on delete cascade,
  variant_id uuid not null references public.product_variants (id) on delete cascade,
  expected integer not null default 0,
  counted integer,
  difference integer generated always as (coalesce(counted, expected) - expected) stored,
  counted_by uuid references public.profiles (id) on delete set null,
  counted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (inventory_id, variant_id)
);

create trigger trg_inventory_counts_updated before update on public.inventory_counts
  for each row execute function public.set_updated_at();
create trigger trg_inventory_items_updated before update on public.inventory_count_items
  for each row execute function public.set_updated_at();

-- Abre inventário com o saldo esperado das variações (opcionalmente filtradas)
create or replace function public.open_inventory(p_name text, p_product_ids uuid[] default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_store uuid := public.auth_store();
  v_id uuid;
begin
  perform public.require_role('admin', 'gerente', 'estoque');
  insert into public.inventory_counts (store_id, name, created_by, scope)
  values (v_store, p_name, auth.uid(), jsonb_build_object('product_ids', p_product_ids))
  returning id into v_id;
  insert into public.inventory_count_items (store_id, inventory_id, variant_id, expected)
  select v_store, v_id, v.id, coalesce(b.on_hand, 0)
  from public.product_variants v
  left join public.stock_balances b on b.variant_id = v.id
  where v.store_id = v_store and v.active
    and (p_product_ids is null or v.product_id = any (p_product_ids));
  return v_id;
end;
$$;

-- Aprova (gerente/admin) e lança os ajustes pela diferença
create or replace function public.approve_inventory(p_inventory uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_store uuid := public.auth_store();
  v_inv public.inventory_counts;
  r record;
  v_n int := 0;
begin
  perform public.require_role('admin', 'gerente');
  select * into v_inv from public.inventory_counts where id = p_inventory and store_id = v_store for update;
  if v_inv.id is null then raise exception 'Inventário não encontrado'; end if;
  if v_inv.status in ('aprovado', 'cancelado') then raise exception 'Inventário já finalizado'; end if;

  for r in
    select i.variant_id, coalesce(i.counted, i.expected) - coalesce(b.on_hand, 0) as diff
    from public.inventory_count_items i
    left join public.stock_balances b on b.variant_id = i.variant_id
    where i.inventory_id = p_inventory and i.counted is not null
  loop
    continue when r.diff = 0;
    insert into public.stock_movements (store_id, variant_id, type, qty, origin, inventory_id, reference, user_id, note)
    values (v_store, r.variant_id, case when r.diff > 0 then 'entrada_ajuste' else 'saida_ajuste' end::public.movement_type,
            r.diff, 'inventario', p_inventory, v_inv.name, auth.uid(), 'Ajuste de inventário aprovado');
    v_n := v_n + 1;
  end loop;

  update public.inventory_counts
    set status = 'aprovado', approved_by = auth.uid(), approved_at = now()
    where id = p_inventory;
  perform public.audit(v_store, 'inventario_aprovado', 'inventory_counts', p_inventory,
    jsonb_build_object('ajustes', v_n, 'nome', v_inv.name));
  return v_n;
end;
$$;

-- ---------- RLS ----------
alter table public.stock_balances enable row level security;
alter table public.stock_movements enable row level security;
alter table public.inventory_counts enable row level security;
alter table public.inventory_count_items enable row level security;

-- Saldo/disponível: todos da loja (sem custo)
create policy stock_balances_select on public.stock_balances for select to authenticated
  using (store_id = (select public.auth_store()));

-- Ledger: só gestão e estoque leem; escrita só por RPC/trigger (security definer)
create policy stock_movements_select on public.stock_movements for select to authenticated
  using (store_id = (select public.auth_store()) and (select public.has_role('admin', 'gerente', 'estoque')));

create policy inventory_counts_select on public.inventory_counts for select to authenticated
  using (store_id = (select public.auth_store()) and (select public.has_role('admin', 'gerente', 'estoque')));
create policy inventory_counts_write on public.inventory_counts for update to authenticated
  using (store_id = (select public.auth_store()) and (select public.has_role('admin', 'gerente', 'estoque')) and status in ('aberto', 'em_aprovacao'))
  with check (store_id = (select public.auth_store()) and status <> 'aprovado');

create policy inventory_items_select on public.inventory_count_items for select to authenticated
  using (store_id = (select public.auth_store()) and (select public.has_role('admin', 'gerente', 'estoque')));
create policy inventory_items_write on public.inventory_count_items for update to authenticated
  using (store_id = (select public.auth_store()) and (select public.has_role('admin', 'gerente', 'estoque'))
    and exists (select 1 from public.inventory_counts c where c.id = inventory_id and c.status in ('aberto', 'em_aprovacao')))
  with check (store_id = (select public.auth_store()));
