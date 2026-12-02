-- =====================================================================
-- Clientes (lojistas), consentimento LGPD e atribuição de origem (Meta)
-- =====================================================================

create type public.customer_origin as enum ('meta_ads', 'click_to_whatsapp', 'organico', 'indicacao', 'loja_fisica', 'instagram', 'outro');

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,           -- razão social / nome
  trade_name text,              -- nome fantasia da loja
  document text,                -- CPF/CNPJ (só dígitos)
  whatsapp text,                -- E.164
  email text,
  city text,
  state text check (state is null or char_length(state) = 2),
  zip text,
  seller_id uuid references public.profiles (id) on delete set null,
  origin public.customer_origin not null default 'organico',
  tags text[] not null default '{}',
  notes text,
  marketing_consent boolean not null default false,
  last_contact_at timestamptz,
  first_order_at timestamptz,
  last_order_at timestamptz,
  is_demo boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index customers_store_document_uq on public.customers (store_id, document) where document is not null and document <> '';
create index customers_store_seller_idx on public.customers (store_id, seller_id);
create index customers_search_idx on public.customers using gin ((coalesce(name, '') || ' ' || coalesce(trade_name, '') || ' ' || coalesce(whatsapp, '') || ' ' || coalesce(document, '')) gin_trgm_ops);
create trigger trg_customers_updated before update on public.customers
  for each row execute function public.set_updated_at();

create table public.customer_consents (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  customer_id uuid not null references public.customers (id) on delete cascade,
  purpose text not null default 'marketing' check (purpose in ('marketing', 'whatsapp', 'meta_conversions')),
  granted boolean not null,
  source text not null default 'sistema', -- link público, vendedora, PDV…
  ip text,
  user_agent text,
  recorded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index customer_consents_customer_idx on public.customer_consents (customer_id, created_at desc);

-- Mantém customers.marketing_consent em dia com o último registro
create or replace function public.sync_consent()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.purpose in ('marketing', 'meta_conversions') then
    update public.customers set marketing_consent = new.granted where id = new.customer_id;
  end if;
  return new;
end;
$$;
create trigger trg_sync_consent after insert on public.customer_consents
  for each row execute function public.sync_consent();

create table public.attribution (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  customer_id uuid references public.customers (id) on delete cascade,
  order_id uuid, -- FK adicionada após orders
  source public.customer_origin not null default 'meta_ads',
  fbclid text,
  fbc text,
  fbp text,
  ctwa_clid text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  campaign_id text,
  campaign_name text,
  adset_id text,
  ad_id text,
  ad_name text,
  landing_url text,
  client_ip text,
  client_user_agent text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index attribution_customer_idx on public.attribution (customer_id, created_at desc);
create index attribution_campaign_idx on public.attribution (store_id, campaign_id);
create trigger trg_attribution_updated before update on public.attribution
  for each row execute function public.set_updated_at();

-- ---------- RLS ----------
alter table public.customers enable row level security;
alter table public.customer_consents enable row level security;
alter table public.attribution enable row level security;

-- Gestão vê todos; caixa vê todos (PDV); vendedora só os dela; estoque vê todos (expedição)
create or replace function public.can_see_customer(p_seller uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case public.auth_role()
    when 'admin' then true
    when 'gerente' then true
    when 'caixa' then true
    when 'estoque' then true
    when 'vendedora' then p_seller = auth.uid()
    else false end
$$;

create policy customers_select on public.customers for select to authenticated
  using (store_id = (select public.auth_store()) and public.can_see_customer(seller_id));
create policy customers_insert on public.customers for insert to authenticated
  with check (
    store_id = (select public.auth_store())
    and (select public.has_role('admin', 'gerente', 'caixa', 'vendedora'))
    and (not (select public.has_role('vendedora')) or seller_id = auth.uid())
  );
create policy customers_update on public.customers for update to authenticated
  using (store_id = (select public.auth_store()) and (
    (select public.has_role('admin', 'gerente', 'caixa')) or ((select public.has_role('vendedora')) and seller_id = auth.uid())))
  with check (store_id = (select public.auth_store()) and (
    (select public.has_role('admin', 'gerente', 'caixa')) or ((select public.has_role('vendedora')) and seller_id = auth.uid())));
create policy customers_delete on public.customers for delete to authenticated
  using (store_id = (select public.auth_store()) and (select public.has_role('admin')));

create policy consents_select on public.customer_consents for select to authenticated
  using (store_id = (select public.auth_store()) and exists (
    select 1 from public.customers c where c.id = customer_id));
create policy consents_insert on public.customer_consents for insert to authenticated
  with check (store_id = (select public.auth_store()) and exists (
    select 1 from public.customers c where c.id = customer_id));

create policy attribution_select on public.attribution for select to authenticated
  using (store_id = (select public.auth_store()) and (
    (select public.is_manager()) or exists (select 1 from public.customers c where c.id = customer_id)));
create policy attribution_insert on public.attribution for insert to authenticated
  with check (store_id = (select public.auth_store()));
create policy attribution_update on public.attribution for update to authenticated
  using (store_id = (select public.auth_store()) and (select public.is_manager()))
  with check (store_id = (select public.auth_store()));
