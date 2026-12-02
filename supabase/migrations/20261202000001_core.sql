-- =====================================================================
-- AgataHub Jeans — núcleo: lojas, perfis, configurações, auditoria
-- Dinheiro sempre em centavos (bigint). Datas no fuso America/Sao_Paulo.
-- =====================================================================

create extension if not exists pg_trgm;

-- ---------- tipos ----------
create type public.app_role as enum ('admin', 'gerente', 'vendedora', 'caixa', 'estoque');

-- ---------- utilitários ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.sp_date(ts timestamptz)
returns date
language sql
immutable
parallel safe
as $$ select (ts at time zone 'America/Sao_Paulo')::date $$;

create or replace function public.sp_today()
returns date
language sql
stable
as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;

-- ---------- lojas ----------
create table public.stores (
  id uuid primary key default gen_random_uuid(),
  store_id uuid generated always as (id) stored,
  name text not null,
  legal_name text,
  document text,
  phone text,
  email text,
  address jsonb not null default '{}'::jsonb,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_stores_updated before update on public.stores
  for each row execute function public.set_updated_at();

-- ---------- perfis ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  store_id uuid not null references public.stores (id),
  full_name text not null,
  email text,
  phone text,
  role public.app_role not null default 'vendedora',
  active boolean not null default true,
  avatar_url text,
  commission_rate_bps integer not null default 300 check (commission_rate_bps between 0 and 10000),
  discount_limit_bps integer check (discount_limit_bps between 0 and 10000),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_store_role_idx on public.profiles (store_id, role);
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helpers de autorização (SECURITY DEFINER para não recursar em RLS).
create or replace function public.auth_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and active
$$;

create or replace function public.auth_store()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select store_id from public.profiles where id = auth.uid() and active
$$;

create or replace function public.has_role(variadic roles public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role = any (roles) from public.profiles where id = auth.uid() and active), false)
$$;

create or replace function public.is_manager()
returns boolean
language sql
stable
as $$ select public.has_role('admin', 'gerente') $$;

-- Falha explícita para RPCs
create or replace function public.require_role(variadic roles public.app_role[])
returns void
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.has_role(variadic roles) then
    raise exception 'Acesso negado' using errcode = '42501';
  end if;
end;
$$;

-- ---------- configurações (uma linha por loja) ----------
create table public.settings (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null unique references public.stores (id) on delete cascade,
  min_order_pieces integer not null default 10,
  min_order_value_cents bigint not null default 0,
  min_order_mode text not null default 'any' check (min_order_mode in ('any', 'all')),
  default_grid_id uuid,
  closed_grid_discount_bps integer not null default 500,
  payment_methods text[] not null default array['pix', 'cartao_credito', 'cartao_debito', 'dinheiro', 'link', 'boleto'],
  shipping_types text[] not null default array['transportadora', 'correios', 'excursao', 'retirada'],
  working_weekdays integer[] not null default array[1, 2, 3, 4, 5, 6],
  discount_limits jsonb not null default '{"admin":10000,"gerente":3000,"vendedora":500,"caixa":500,"estoque":0}'::jsonb,
  ranking_show_values boolean not null default false,
  stale_product_days integer not null default 45,
  coverage_alert_days integer not null default 15,
  whatsapp_templates jsonb not null default '{}'::jsonb,
  pix_key text,
  payment_instructions text,
  meta_enabled boolean not null default true,
  meta_send_initiate_checkout boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_settings_updated before update on public.settings
  for each row execute function public.set_updated_at();

create table public.holidays (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  day date not null,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, day)
);

-- ---------- auditoria ----------
create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id uuid,
  data jsonb not null default '{}'::jsonb,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index audit_log_store_created_idx on public.audit_log (store_id, created_at desc);
create index audit_log_entity_idx on public.audit_log (entity, entity_id);

create or replace function public.audit(
  p_store uuid,
  p_action text,
  p_entity text,
  p_entity_id uuid,
  p_data jsonb default '{}'::jsonb
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.audit_log (store_id, actor_id, action, entity, entity_id, data)
  values (p_store, auth.uid(), p_action, p_entity, p_entity_id, coalesce(p_data, '{}'::jsonb));
$$;

-- ---------- RLS ----------
alter table public.stores enable row level security;
alter table public.profiles enable row level security;
alter table public.settings enable row level security;
alter table public.holidays enable row level security;
alter table public.audit_log enable row level security;

create policy stores_select on public.stores for select to authenticated
  using (id = (select public.auth_store()));
create policy stores_update on public.stores for update to authenticated
  using (id = (select public.auth_store()) and (select public.has_role('admin')))
  with check (id = (select public.auth_store()));

-- Todos da loja veem nomes dos colegas (ranking, responsável). Comissão só gestor ou o próprio.
create policy profiles_select on public.profiles for select to authenticated
  using (store_id = (select public.auth_store()));
create policy profiles_admin_write on public.profiles for all to authenticated
  using (store_id = (select public.auth_store()) and (select public.has_role('admin')))
  with check (store_id = (select public.auth_store()) and (select public.has_role('admin')));
create policy profiles_self_update on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Impede que um usuário altere o próprio perfil/comissão/loja sem ser admin.
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.has_role('admin') then
    return new;
  end if;
  if new.role is distinct from old.role
     or new.store_id is distinct from old.store_id
     or new.commission_rate_bps is distinct from old.commission_rate_bps
     or new.discount_limit_bps is distinct from old.discount_limit_bps
     or new.active is distinct from old.active then
    raise exception 'Somente o admin altera perfil, loja, comissão ou limite de desconto' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger trg_profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

create policy settings_select on public.settings for select to authenticated
  using (store_id = (select public.auth_store()));
create policy settings_write on public.settings for update to authenticated
  using (store_id = (select public.auth_store()) and (select public.is_manager()))
  with check (store_id = (select public.auth_store()));

create policy holidays_select on public.holidays for select to authenticated
  using (store_id = (select public.auth_store()));
create policy holidays_write on public.holidays for all to authenticated
  using (store_id = (select public.auth_store()) and (select public.is_manager()))
  with check (store_id = (select public.auth_store()) and (select public.is_manager()));

create policy audit_select on public.audit_log for select to authenticated
  using (store_id = (select public.auth_store()) and (select public.is_manager()));
-- inserção só via função audit() (security definer)
