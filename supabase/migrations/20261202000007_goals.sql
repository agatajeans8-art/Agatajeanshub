-- =====================================================================
-- Metas (loja e vendedora) e regras de comissão
-- =====================================================================

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  seller_id uuid references public.profiles (id) on delete cascade, -- null = meta da loja
  month date not null check (extract(day from month) = 1),
  amount_cents bigint not null check (amount_cents >= 0),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index goals_store_month_seller_uq on public.goals (store_id, month, coalesce(seller_id, '00000000-0000-0000-0000-000000000000'::uuid));
create trigger trg_goals_updated before update on public.goals
  for each row execute function public.set_updated_at();

create table public.commission_rules (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  seller_id uuid not null references public.profiles (id) on delete cascade,
  rate_bps integer not null default 300 check (rate_bps between 0 and 10000),
  goal_bonus_bps integer not null default 0 check (goal_bonus_bps between 0 and 10000),
  goal_bonus_fixed_cents bigint not null default 0 check (goal_bonus_fixed_cents >= 0),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (store_id, seller_id)
);
create trigger trg_commission_rules_updated before update on public.commission_rules
  for each row execute function public.set_updated_at();

-- Mantém profiles.commission_rate_bps sincronizado com a regra
create or replace function public.sync_commission_rate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles set commission_rate_bps = new.rate_bps where id = new.seller_id;
  return new;
end;
$$;
create trigger trg_sync_commission after insert or update of rate_bps on public.commission_rules
  for each row execute function public.sync_commission_rate();

-- Define a meta da loja e distribui igualmente entre vendedoras ativas
create or replace function public.set_store_goal(p_month date, p_amount_cents bigint, p_split boolean default true)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_store uuid := public.auth_store();
  v_month date := date_trunc('month', p_month)::date;
  v_sellers uuid[];
  v_n int;
  v_base bigint;
  v_rest bigint;
  i int;
begin
  perform public.require_role('admin', 'gerente');
  insert into public.goals (store_id, seller_id, month, amount_cents)
  values (v_store, null, v_month, p_amount_cents)
  on conflict (store_id, month, coalesce(seller_id, '00000000-0000-0000-0000-000000000000'::uuid))
  do update set amount_cents = excluded.amount_cents;
  if not p_split then return; end if;
  select array_agg(id order by full_name) into v_sellers from public.profiles
   where store_id = v_store and role = 'vendedora' and active;
  v_n := coalesce(cardinality(v_sellers), 0);
  if v_n = 0 then return; end if;
  v_base := p_amount_cents / v_n;
  v_rest := p_amount_cents - v_base * v_n;
  for i in 1..v_n loop
    insert into public.goals (store_id, seller_id, month, amount_cents)
    values (v_store, v_sellers[i], v_month, v_base + case when i <= v_rest then 1 else 0 end)
    on conflict (store_id, month, coalesce(seller_id, '00000000-0000-0000-0000-000000000000'::uuid))
    do update set amount_cents = excluded.amount_cents;
  end loop;
end;
$$;

-- Dias úteis no intervalo (dias de funcionamento + feriados da loja)
create or replace function public.business_days(p_store uuid, p_from date, p_to date)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int
    from generate_series(p_from, p_to, interval '1 day') d
   where extract(dow from d)::int = any (coalesce((select working_weekdays from public.settings where store_id = p_store), array[1,2,3,4,5,6]))
     and not exists (select 1 from public.holidays h where h.store_id = p_store and h.day = d::date)
$$;

-- ---------- RLS ----------
alter table public.goals enable row level security;
alter table public.commission_rules enable row level security;

create policy goals_select on public.goals for select to authenticated
  using (store_id = (select public.auth_store()) and ((select public.is_manager()) or seller_id = auth.uid() or seller_id is null));
create policy goals_write on public.goals for all to authenticated
  using (store_id = (select public.auth_store()) and (select public.is_manager()))
  with check (store_id = (select public.auth_store()) and (select public.is_manager()));

create policy commission_rules_select on public.commission_rules for select to authenticated
  using (store_id = (select public.auth_store()) and ((select public.is_manager()) or seller_id = auth.uid()));
create policy commission_rules_write on public.commission_rules for all to authenticated
  using (store_id = (select public.auth_store()) and (select public.is_manager()))
  with check (store_id = (select public.auth_store()) and (select public.is_manager()));
