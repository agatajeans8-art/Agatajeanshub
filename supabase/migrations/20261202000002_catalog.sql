-- =====================================================================
-- Catálogo: fornecedores, categorias, coleções, grades, REFs e variações
-- Custo fica em tabelas separadas (product_costs / variant_costs) com RLS
-- restrita — nunca chega ao client da vendedora nem do caixa.
-- =====================================================================

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  kind text not null default 'fornecedor' check (kind in ('fornecedor', 'faccao', 'producao_propria')),
  document text,
  phone text,
  email text,
  notes text,
  active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  sort integer not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, name)
);

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  starts_on date,
  active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, name)
);

create table public.size_grids (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  sizes text[] not null check (cardinality(sizes) > 0),
  is_default boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, name)
);

alter table public.settings
  add constraint settings_default_grid_fk foreign key (default_grid_id) references public.size_grids (id) on delete set null;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  ref text not null,
  name text not null,
  category_id uuid references public.categories (id) on delete set null,
  collection_id uuid references public.collections (id) on delete set null,
  supplier_id uuid references public.suppliers (id) on delete set null,
  grid_id uuid references public.size_grids (id) on delete set null,
  fit text, -- modelagem: skinny, mom, wide leg, flare, reta, cargo…
  fabric text, -- tecido/composição
  wash text, -- lavagem principal
  description text,
  ncm text,
  wholesale_price_cents bigint not null check (wholesale_price_cents >= 0),
  closed_grid_discount_bps integer not null default 500 check (closed_grid_discount_bps between 0 and 10000),
  min_stock integer not null default 0 check (min_stock >= 0),
  active boolean not null default true,
  cover_image_url text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, ref)
);
create index products_store_active_idx on public.products (store_id, active);
create index products_search_idx on public.products using gin ((ref || ' ' || name) gin_trgm_ops);
create index products_category_idx on public.products (category_id);
create index products_collection_idx on public.products (collection_id);

-- Faixas de preço por quantidade (opcional)
create table public.product_price_tiers (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  min_qty integer not null check (min_qty > 0),
  price_cents bigint not null check (price_cents >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, min_qty)
);

create sequence public.ean_seq start 1;

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  color text not null, -- lavagem/cor
  size text not null,
  sku text not null,
  ean text not null,
  price_cents bigint, -- override do preço da REF (null = usa o da REF)
  min_stock integer not null default 0 check (min_stock >= 0),
  active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, sku),
  unique (store_id, ean),
  unique (product_id, color, size)
);
create index product_variants_product_idx on public.product_variants (product_id);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  path text not null,
  url text not null,
  color text,
  sort integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index product_images_product_idx on public.product_images (product_id, sort);

-- ---------- custos (restritos) ----------
create table public.product_costs (
  product_id uuid primary key references public.products (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  cost_cents bigint not null default 0 check (cost_cents >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.variant_costs (
  variant_id uuid primary key references public.product_variants (id) on delete cascade,
  store_id uuid not null references public.stores (id) on delete cascade,
  cost_cents bigint not null check (cost_cents >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Custo efetivo de uma variação (override ou da REF)
create or replace function public.variant_cost(p_variant uuid)
returns bigint
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(vc.cost_cents, pc.cost_cents, 0)
  from public.product_variants v
  left join public.variant_costs vc on vc.variant_id = v.id
  left join public.product_costs pc on pc.product_id = v.product_id
  where v.id = p_variant
$$;
revoke execute on function public.variant_cost(uuid) from public;


-- Código curto de cor/lavagem (espelho de slugCode em src/lib/sku.ts): "Azul claro" → "AZUC"
create or replace function public.color_code(p text, p_max int default 4)
returns text
language plpgsql
immutable
as $$
declare
  clean text;
  words text[];
  initials text := '';
  w text;
begin
  clean := upper(translate(coalesce(p, ''), 'áàâãäéèêëíìîïóòôõöúùûüçÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇ',
                                         'aaaaaeeeeiiiiooooouuuucAAAAAEEEEIIIIOOOOOUUUUC'));
  clean := btrim(regexp_replace(regexp_replace(clean, '[^A-Z0-9 ]', ' ', 'g'), '\s+', ' ', 'g'));
  if clean = '' then return 'X'; end if;
  words := string_to_array(clean, ' ');
  if cardinality(words) = 1 then return left(words[1], p_max); end if;
  foreach w in array words loop initials := initials || left(w, 1); end loop;
  if length(initials) >= p_max then return left(initials, p_max); end if;
  return left(left(words[1], p_max - length(initials) + 1) || substr(initials, 2), p_max);
end;
$$;

-- ---------- gatilhos ----------
do $$
declare t text;
begin
  foreach t in array array['suppliers', 'categories', 'collections', 'size_grids', 'products', 'product_price_tiers',
    'product_variants', 'product_images', 'product_costs', 'variant_costs']
  loop
    execute format('create trigger trg_%1$s_updated before update on public.%1$s for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- Gera EAN-13 interno (prefixo 2) quando não informado
create or replace function public.next_internal_ean()
returns text
language plpgsql
as $$
declare
  body text := '2' || lpad(nextval('public.ean_seq')::text, 11, '0');
  s int := 0;
  i int;
begin
  for i in 1..12 loop
    s := s + (substr(body, i, 1))::int * (case when i % 2 = 1 then 1 else 3 end);
  end loop;
  return body || ((10 - (s % 10)) % 10)::text;
end;
$$;

create or replace function public.variant_defaults()
returns trigger
language plpgsql
as $$
begin
  if new.ean is null or new.ean = '' then
    new.ean := public.next_internal_ean();
  end if;
  return new;
end;
$$;
create trigger trg_variant_defaults before insert on public.product_variants
  for each row execute function public.variant_defaults();

-- Auditoria de alteração de preço
create or replace function public.audit_price_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.wholesale_price_cents is distinct from old.wholesale_price_cents
     or new.closed_grid_discount_bps is distinct from old.closed_grid_discount_bps then
    perform public.audit(new.store_id, 'preco_alterado', 'products', new.id, jsonb_build_object(
      'ref', new.ref,
      'de', old.wholesale_price_cents, 'para', new.wholesale_price_cents,
      'grade_de', old.closed_grid_discount_bps, 'grade_para', new.closed_grid_discount_bps));
  end if;
  return new;
end;
$$;
create trigger trg_products_price_audit after update on public.products
  for each row execute function public.audit_price_change();

-- ---------- RLS ----------
do $$
declare t text;
begin
  foreach t in array array['suppliers', 'categories', 'collections', 'size_grids', 'products', 'product_price_tiers',
    'product_variants', 'product_images']
  loop
    execute format('alter table public.%I enable row level security', t);
    -- leitura: todos da loja
    execute format($p$create policy %1$s_select on public.%1$s for select to authenticated
      using (store_id = (select public.auth_store()))$p$, t);
    -- escrita: admin, gerente e estoque
    execute format($p$create policy %1$s_write on public.%1$s for all to authenticated
      using (store_id = (select public.auth_store()) and (select public.has_role('admin','gerente','estoque')))
      with check (store_id = (select public.auth_store()) and (select public.has_role('admin','gerente','estoque')))$p$, t);
  end loop;
end $$;

-- Fornecedor (custo de compra) não é exposto à vendedora/caixa
drop policy suppliers_select on public.suppliers;
create policy suppliers_select on public.suppliers for select to authenticated
  using (store_id = (select public.auth_store()) and (select public.has_role('admin','gerente','estoque')));

alter table public.product_costs enable row level security;
alter table public.variant_costs enable row level security;
create policy product_costs_all on public.product_costs for all to authenticated
  using (store_id = (select public.auth_store()) and (select public.has_role('admin','gerente','estoque')))
  with check (store_id = (select public.auth_store()) and (select public.has_role('admin','gerente','estoque')));
create policy variant_costs_all on public.variant_costs for all to authenticated
  using (store_id = (select public.auth_store()) and (select public.has_role('admin','gerente','estoque')))
  with check (store_id = (select public.auth_store()) and (select public.has_role('admin','gerente','estoque')));
