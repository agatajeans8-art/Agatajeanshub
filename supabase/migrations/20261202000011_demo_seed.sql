-- =====================================================================
-- Dados de demonstração (tudo com is_demo = true; removível com clear_demo)
-- Executado pelo script scripts/seed-demo.mjs (service role), em partes.
-- =====================================================================

create or replace function public.demo_pick(arr text[])
returns text
language sql
volatile
as $$ select arr[1 + floor(random() * cardinality(arr))::int] $$;

-- ---------- catálogo + estoque inicial ----------
create or replace function public.seed_demo_catalog(p_store uuid, p_stock_user uuid, p_start date)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_grid uuid;
  v_sizes text[];
  v_sup uuid[];
  v_col uuid[];
  v_cat record;
  v_prod uuid;
  v_ref text;
  v_name text;
  v_fit text;
  v_price bigint;
  v_washes text[] := array['Azul claro', 'Azul médio', 'Azul escuro', 'Black', 'Off white', 'Destroyed', 'Delavê', 'Marmorizado'];
  v_pick text[];
  v_w text;
  v_s text;
  v_var uuid;
  i int := 0;
  k int;
  defs jsonb := '[
    {"cat":"Calças","fit":"Skinny","min":89,"max":129,"n":6},
    {"cat":"Calças","fit":"Mom","min":99,"max":139,"n":6},
    {"cat":"Calças","fit":"Wide leg","min":109,"max":149,"n":6},
    {"cat":"Calças","fit":"Flare","min":99,"max":139,"n":4},
    {"cat":"Calças","fit":"Reta","min":95,"max":129,"n":3},
    {"cat":"Calças","fit":"Cargo","min":119,"max":159,"n":3},
    {"cat":"Shorts","fit":"Short mom","min":59,"max":85,"n":4},
    {"cat":"Saias","fit":"Saia midi","min":75,"max":99,"n":3},
    {"cat":"Jaquetas","fit":"Jaqueta oversized","min":129,"max":179,"n":3},
    {"cat":"Macacões","fit":"Macacão","min":139,"max":179,"n":2}
  ]';
  d jsonb;
  v_names text[] := array['Ana', 'Bia', 'Clara', 'Duda', 'Eva', 'Flor', 'Gabi', 'Helô', 'Isa', 'Jade', 'Lara', 'Lua',
                           'Malu', 'Nina', 'Olívia', 'Pietra', 'Rafa', 'Sofia', 'Tati', 'Valen', 'Bruna', 'Cecília', 'Dani', 'Elis',
                           'Fê', 'Giovana', 'Iris', 'Júlia', 'Kika', 'Lívia', 'Mel', 'Nanda', 'Paola', 'Quel', 'Rebeca', 'Sami',
                           'Tainá', 'Vivi', 'Yasmin', 'Zoe'];
begin
  perform setseed(0.42);
  select id, sizes into v_grid, v_sizes from public.size_grids where store_id = p_store and is_default limit 1;

  insert into public.suppliers (store_id, name, kind, phone, is_demo) values
    (p_store, 'Lavanderia Indigo Brás', 'fornecedor', '+5511940001111', true),
    (p_store, 'Facção Costura Fina', 'faccao', '+5511940002222', true),
    (p_store, 'Facção Ponto Certo', 'faccao', '+5562940003333', true),
    (p_store, 'Tecelagem Denim Sul', 'fornecedor', '+5547940004444', true);
  select array_agg(id) into v_sup from public.suppliers where store_id = p_store and is_demo;

  insert into public.collections (store_id, name, starts_on, is_demo) values
    (p_store, 'Essenciais', p_start, true),
    (p_store, 'Inverno 2026', p_start + 30, true),
    (p_store, 'Verão 2027', p_start + 120, true)
  on conflict (store_id, name) do nothing;
  select array_agg(id order by starts_on) into v_col from public.collections where store_id = p_store and is_demo;

  for d in select * from jsonb_array_elements(defs) loop
    select id into v_cat from public.categories where store_id = p_store and name = d ->> 'cat';
    for k in 1..(d ->> 'n')::int loop
      i := i + 1;
      v_ref := 'AG' || (1000 + i * 7)::text;
      v_fit := d ->> 'fit';
      v_name := v_fit || ' ' || v_names[i];
      v_price := ((d ->> 'min')::int + floor(random() * ((d ->> 'max')::int - (d ->> 'min')::int))::int) * 100 + 90;
      insert into public.products (store_id, ref, name, category_id, collection_id, supplier_id, grid_id, fit, fabric, wash,
                                   description, ncm, wholesale_price_cents, closed_grid_discount_bps, min_stock, is_demo, created_at)
      values (p_store, v_ref, v_name, v_cat.id, v_col[1 + (i % cardinality(v_col))], v_sup[1 + (i % cardinality(v_sup))], v_grid,
              v_fit, public.demo_pick(array['98% algodão 2% elastano', '100% algodão', '92% algodão 6% poliéster 2% elastano']),
              null, 'Modelagem ' || lower(v_fit) || ' com caimento ajustado e lavagem exclusiva Agata.', '62046200',
              v_price, 500, 12, true, p_start::timestamp at time zone 'America/Sao_Paulo')
      returning id into v_prod;
      insert into public.product_costs (product_id, store_id, cost_cents)
      values (v_prod, p_store, round(v_price * (0.48 + random() * 0.12)));
      -- 2 a 3 lavagens por REF
      v_pick := array(select w from unnest(v_washes) w order by random() limit 2 + floor(random() * 2)::int);
      update public.products set wash = v_pick[1] where id = v_prod;
      foreach v_w in array v_pick loop
        foreach v_s in array v_sizes loop
          insert into public.product_variants (store_id, product_id, color, size, sku, ean, min_stock, is_demo)
          values (p_store, v_prod, v_w, v_s,
                  v_ref || '-' || public.color_code(v_w) || '-' || v_s,
                  null, case when v_s in ('38', '40', '42') then 4 else 2 end, true)
          returning id into v_var;
          -- estoque inicial (compra/facção)
          insert into public.stock_movements (store_id, variant_id, type, qty, origin, reference, user_id, is_demo, created_at, unit_cost_cents)
          values (p_store, v_var, case when random() < 0.5 then 'entrada_compra' else 'entrada_faccao' end::public.movement_type,
                  case when v_s in ('38', '40', '42') then 30 + floor(random() * 20)::int else 14 + floor(random() * 12)::int end,
                  'nf', 'NF ' || (10000 + i)::text, p_stock_user, true,
                  (p_start - 2)::timestamp at time zone 'America/Sao_Paulo' + interval '10 hours', null);
        end loop;
      end loop;
    end loop;
  end loop;
  return i;
end;
$$;

-- ---------- clientes (lojistas) ----------
create or replace function public.seed_demo_customers(p_store uuid, p_sellers uuid[], p_n int, p_start date)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prefix text[] := array['Boutique', 'Loja', 'Espaço', 'Ateliê', 'Studio', 'Bazar', 'Moda', 'Closet', 'Empório', 'Vitrine'];
  v_suffix text[] := array['Bella', 'Charme', 'Elegance', 'da Ju', 'Glamour', 'Jeans & Cia', 'Mulher', 'Fashion', 'Estilo',
                            'Bonita', 'Rosa', 'Vip', 'Maria', 'Divas', 'Prime', 'Encanto', 'Aurora', 'Lírio', 'Bem Vestir', 'Real'];
  v_owner text[] := array['Ana Paula', 'Maria José', 'Juliana', 'Fernanda', 'Patrícia', 'Aline', 'Camila', 'Renata', 'Daniela',
                           'Vanessa', 'Simone', 'Cristiane', 'Luciana', 'Adriana', 'Tatiane', 'Kelly', 'Priscila', 'Rosângela'];
  v_cities text[] := array['Goiânia|GO', 'Anápolis|GO', 'Brasília|DF', 'Uberlândia|MG', 'Belo Horizonte|MG', 'Montes Claros|MG',
                            'São Paulo|SP', 'Campinas|SP', 'Ribeirão Preto|SP', 'Cuiabá|MT', 'Rondonópolis|MT', 'Palmas|TO',
                            'Salvador|BA', 'Feira de Santana|BA', 'Vitória da Conquista|BA', 'Recife|PE', 'Caruaru|PE',
                            'Fortaleza|CE', 'Teresina|PI', 'São Luís|MA', 'Belém|PA', 'Manaus|AM', 'Porto Velho|RO',
                            'Campo Grande|MS', 'Londrina|PR', 'Curitiba|PR', 'Rio de Janeiro|RJ', 'Vitória|ES', 'Aracaju|SE', 'Natal|RN'];
  v_campaigns text[] := array['CTWA | Lojistas | Lookalike', 'Conversão | Coleção Inverno', 'CTWA | Remarketing 30d', 'Leads | Atacado Nordeste'];
  v_city text;
  v_origin public.customer_origin;
  v_id uuid;
  v_created timestamptz;
  v_doc text;
  i int;
  r double precision;
begin
  perform setseed(0.17);
  for i in 1..p_n loop
    v_city := public.demo_pick(v_cities);
    r := random();
    v_origin := case when r < 0.30 then 'click_to_whatsapp' when r < 0.45 then 'meta_ads' when r < 0.65 then 'indicacao'
                     when r < 0.80 then 'instagram' when r < 0.92 then 'loja_fisica' else 'organico' end;
    v_created := (p_start - 30 + floor(random() * 200)::int)::timestamp at time zone 'America/Sao_Paulo' + interval '9 hours'
                 + (random() * interval '9 hours');
    -- CNPJ fictício de 14 dígitos (não validado) — demo
    v_doc := lpad((10000000 + i * 7919)::text, 8, '0') || '0001' || lpad((i % 97)::text, 2, '0');
    insert into public.customers (store_id, name, trade_name, document, whatsapp, email, city, state, zip, seller_id, origin, tags,
                                  marketing_consent, is_demo, created_at, last_contact_at)
    values (p_store,
            public.demo_pick(v_owner) || ' ' || public.demo_pick(array['Silva', 'Souza', 'Oliveira', 'Santos', 'Lima', 'Costa', 'Pereira', 'Almeida']),
            public.demo_pick(v_prefix) || ' ' || public.demo_pick(v_suffix),
            v_doc,
            '+55' || (array['62', '61', '34', '31', '11', '19', '65', '71', '81', '85', '98', '91', '92', '67', '43', '21', '27'])[1 + floor(random() * 17)::int]
              || '9' || lpad(floor(random() * 99999999)::text, 8, '0'),
            'contato' || i || '@exemplo.com.br',
            split_part(v_city, '|', 1), split_part(v_city, '|', 2), lpad(floor(random() * 99999999)::text, 8, '0'),
            p_sellers[1 + (i % cardinality(p_sellers))], v_origin,
            case when random() < 0.2 then array['revenda'] when random() < 0.1 then array['excursão'] else '{}'::text[] end,
            random() < 0.9, true, v_created, v_created + interval '1 day')
    returning id into v_id;
    insert into public.customer_consents (store_id, customer_id, purpose, granted, source, created_at)
    select p_store, v_id, 'marketing', c.marketing_consent, 'vendedora', v_created from public.customers c where c.id = v_id;
    if v_origin in ('click_to_whatsapp', 'meta_ads') then
      insert into public.attribution (store_id, customer_id, source, fbclid, fbc, fbp, ctwa_clid, utm_source, utm_medium, utm_campaign,
                                      campaign_id, campaign_name, ad_id, ad_name, is_demo, created_at)
      values (p_store, v_id, v_origin,
              case when v_origin = 'meta_ads' then 'IwAR' || md5(v_id::text) end,
              case when v_origin = 'meta_ads' then 'fb.1.' || extract(epoch from v_created)::bigint * 1000 || '.IwAR' || md5(v_id::text) end,
              case when v_origin = 'meta_ads' then 'fb.1.' || extract(epoch from v_created)::bigint * 1000 || '.' || (random() * 1e9)::bigint end,
              case when v_origin = 'click_to_whatsapp' then 'ARA' || substr(md5(v_id::text || 'ctwa'), 1, 24) end,
              'facebook', 'paid', null,
              '1202' || (1 + floor(random() * 4))::int, public.demo_pick(v_campaigns),
              '2384' || floor(random() * 99999)::int, 'Anúncio ' || (1 + floor(random() * 6))::int, true, v_created);
    end if;
  end loop;
  -- campanhas: alinhar campaign_id ao nome
  update public.attribution a set campaign_id = '12020' || array_position(v_campaigns, a.campaign_name)
   where a.store_id = p_store and a.is_demo;
  return p_n;
end;
$$;

-- ---------- pedidos de um dia ----------
create or replace function public.seed_demo_day(
  p_store uuid, p_day date, p_sellers uuid[], p_cashier uuid, p_stock_user uuid, p_today date
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dow int := extract(dow from p_day)::int;
  v_age int := p_today - p_day;
  v_growth numeric := 1 + greatest(0, 180 - v_age) / 180.0 * 0.35;
  v_n_pdv int;
  v_n_wa int;
  v_total int := 0;
  v_session uuid;
  v_order uuid;
  v_channel public.order_channel;
  v_seller uuid;
  v_customer public.customers;
  v_ts timestamptz;
  v_paid timestamptz;
  v_prods uuid[];
  v_prod uuid;
  v_lines jsonb;
  v_colors text[];
  v_c text;
  v_sizes text[];
  v_s text;
  v_closed boolean;
  v_subtotal bigint;
  v_items int;
  v_discount bigint;
  v_shipping bigint;
  v_status public.order_status;
  v_method text;
  v_origin public.order_origin;
  v_attr uuid;
  v_had_orders boolean;
  v_rate int;
  r double precision;
  i int;
  j int;
  rec record;
begin
  if v_dow = 0 then return 0; end if; -- domingo fechado
  perform setseed(((p_day - date '2020-01-01') % 997) / 997.0);
  v_n_pdv := round((2 + floor(random() * 4) + case when v_dow = 6 then 3 else 0 end) * v_growth);
  v_n_wa := round((3 + floor(random() * 6) + case when v_dow in (1, 2) then 2 else 0 end) * v_growth);
  if v_age = 0 then
    v_n_pdv := ceil(v_n_pdv * 0.6);
    v_n_wa := ceil(v_n_wa * 0.6);
  end if;

  -- sessão de caixa do dia
  insert into public.cash_sessions (store_id, opened_by, opened_at, opening_cents, status, is_demo)
  values (p_store, p_cashier, p_day::timestamp at time zone 'America/Sao_Paulo' + interval '8 hours 45 minutes', 20000,
          case when v_age = 0 then 'aberto' else 'fechado' end, true)
  returning id into v_session;

  for i in 1..(v_n_pdv + v_n_wa) loop
    v_channel := case when i <= v_n_pdv then 'pdv' else 'whatsapp' end;
    v_ts := p_day::timestamp at time zone 'America/Sao_Paulo' + interval '9 hours' + (random() * interval '9 hours');
    if v_age = 0 and v_ts > now() then v_ts := now() - (random() * interval '2 hours'); end if;

    -- cliente e vendedora
    if v_channel = 'whatsapp' or random() < 0.75 then
      select * into v_customer from public.customers
       where store_id = p_store and is_demo and created_at <= v_ts
       order by (abs(hashtext(id::text || p_day::text)) % 1000) * (case when tags @> array['revenda'] then 0.3 else 1 end)
       limit 1;
    else
      v_customer := null;
    end if;
    if v_channel = 'whatsapp' then
      if v_customer.id is null then continue; end if;
      v_seller := v_customer.seller_id;
    else
      v_seller := case when random() < 0.3 then p_sellers[1 + floor(random() * cardinality(p_sellers))::int] else p_cashier end;
    end if;
    select commission_rate_bps into v_rate from public.profiles where id = v_seller and role = 'vendedora';

    v_had_orders := v_customer.id is not null and exists (select 1 from public.orders where customer_id = v_customer.id and paid_at is not null);
    v_attr := null;
    v_origin := case
      when v_channel = 'pdv' then 'loja_fisica'
      when v_had_orders then 'recompra'
      when v_customer.origin = 'click_to_whatsapp' then 'click_to_whatsapp'
      when v_customer.origin = 'meta_ads' then 'meta_ads'
      when v_customer.origin = 'indicacao' then 'indicacao'
      else 'organico' end;
    if v_origin in ('meta_ads', 'click_to_whatsapp') then
      select id into v_attr from public.attribution where customer_id = v_customer.id order by created_at limit 1;
    end if;

    insert into public.orders (store_id, channel, status, seller_id, customer_id, origin, attribution_id, commission_rate_bps,
                               shipping_type, is_demo, created_at, cash_session_id)
    values (p_store, v_channel, 'rascunho', v_seller, v_customer.id, v_origin, v_attr, coalesce(v_rate, 0),
            case when v_channel = 'whatsapp' then public.demo_pick(array['transportadora', 'correios', 'excursao', 'excursao', 'retirada']) end,
            true, v_ts, case when v_channel = 'pdv' then v_session end)
    returning id into v_order;

    -- itens: 1–4 REFs (curva de Pareto), 1–2 lavagens, grade fechada ou parcial
    v_prods := array(
      select p.id from public.products p where p.store_id = p_store and p.is_demo
       order by power(random(), 1.0 / (1 + 3.0 * (1 - (abs(hashtext(p.ref)) % 100) / 100.0))) desc
       limit (case when v_channel = 'pdv' then 1 + floor(random() * 2) else 1 + floor(random() * 4) end)::int);
    foreach v_prod in array v_prods loop
      v_lines := '[]'::jsonb;
      v_colors := array(select distinct color from public.product_variants where product_id = v_prod order by 1);
      v_colors := array(select c from unnest(v_colors) c order by random() limit (1 + floor(random() * 2))::int);
      foreach v_c in array v_colors loop
        v_closed := random() < (case when v_channel = 'whatsapp' then 0.55 else 0.15 end);
        for rec in select v.id, v.size from public.product_variants v where v.product_id = v_prod and v.color = v_c loop
          if v_closed then
            j := 1 + case when random() < 0.25 then 1 else 0 end;
          elsif v_channel = 'pdv' then
            j := case when random() < 0.35 then 1 + floor(random() * 2)::int else 0 end;
          else
            j := case when rec.size in ('38', '40', '42') then floor(random() * 4)::int else floor(random() * 2)::int end;
          end if;
          if j > 0 then
            -- garante estoque: reposição da facção se faltar
            if coalesce((select on_hand from public.stock_balances where variant_id = rec.id), 0) < j then
              insert into public.stock_movements (store_id, variant_id, type, qty, origin, reference, user_id, is_demo, created_at)
              values (p_store, rec.id, 'entrada_faccao', 24, 'faccao', 'Reposição facção', p_stock_user, true, v_ts - interval '3 hours');
            end if;
            v_lines := v_lines || jsonb_build_object('variant_id', rec.id, 'qty', j);
          end if;
        end loop;
      end loop;
      if jsonb_array_length(v_lines) > 0 then
        insert into public.order_items (store_id, order_id, product_id, variant_id, ref, name, color, size, sku, qty,
                                        unit_price_cents, closed_grid_qty, total_cents, created_at)
        select p_store, v_order, p.id, v.id, p.ref, p.name, v.color, v.size, v.sku, pr.qty, pr.unit_price_cents,
               pr.closed_grid_qty, pr.total_cents, v_ts
          from public.price_ref_lines(v_prod, v_lines) pr
          join public.product_variants v on v.id = pr.variant_id
          join public.products p on p.id = v.product_id;
      end if;
    end loop;

    select coalesce(sum(total_cents), 0), coalesce(sum(qty), 0) into v_subtotal, v_items from public.order_items where order_id = v_order;
    if v_items = 0 then
      delete from public.orders where id = v_order;
      continue;
    end if;
    v_discount := case when random() < 0.2 then round(v_subtotal * (random() * 0.05)) else 0 end;
    v_shipping := case when v_channel = 'whatsapp' then (array[0, 0, 2500, 3500, 4900, 6900, 8900])[1 + floor(random() * 7)::int] else 0 end;

    -- status final conforme a idade do pedido
    r := random();
    if v_channel = 'pdv' then
      v_status := 'entregue';
    elsif v_age >= 6 then
      v_status := case when r < 0.06 then 'cancelado' else 'entregue' end;
    elsif v_age >= 3 then
      v_status := case when r < 0.05 then 'cancelado' when r < 0.55 then 'entregue' else 'enviado' end;
    elsif v_age >= 1 then
      v_status := case when r < 0.05 then 'cancelado' when r < 0.35 then 'enviado' when r < 0.55 then 'embalado'
                       when r < 0.75 then 'em_separacao' else 'pago' end;
    else
      v_status := case when r < 0.25 then 'rascunho' when r < 0.55 then 'aguardando_pagamento' when r < 0.85 then 'pago' else 'em_separacao' end;
    end if;

    v_paid := case when v_status in ('rascunho', 'aguardando_pagamento') or (v_status = 'cancelado') then null
                   when v_channel = 'pdv' then v_ts
                   else least(v_ts + (random() * interval '20 hours'), greatest(now(), v_ts)) end;

    update public.orders set
      subtotal_cents = v_subtotal, discount_cents = v_discount, shipping_cents = v_shipping,
      total_cents = v_subtotal - v_discount + v_shipping, items_count = v_items,
      status = v_status,
      paid_at = v_paid,
      commission_cents = case when v_paid is not null then round((v_subtotal - v_discount) * coalesce(v_rate, 0) / 10000.0) else 0 end,
      shipped_at = case when v_status in ('enviado', 'entregue') and v_channel = 'whatsapp' then v_paid + interval '1 day' end,
      delivered_at = case when v_status = 'entregue' then coalesce(v_paid, v_ts) + case when v_channel = 'whatsapp' then interval '4 days' else interval '0' end end,
      canceled_at = case when v_status = 'cancelado' then v_ts + interval '1 day' end,
      cancel_reason = case when v_status = 'cancelado' then 'Cliente desistiu' end,
      tracking_code = case when v_status in ('enviado', 'entregue') and v_channel = 'whatsapp' then 'BR' || lpad(floor(random() * 1e9)::text, 9, '0') || 'AG' end,
      updated_at = v_ts
    where id = v_order;

    insert into public.order_status_history (store_id, order_id, from_status, to_status, user_id, created_at)
    values (p_store, v_order, null, 'rascunho', v_seller, v_ts);
    if v_status <> 'rascunho' then
      insert into public.order_status_history (store_id, order_id, from_status, to_status, user_id, created_at)
      values (p_store, v_order, 'rascunho', v_status, v_seller, coalesce(v_paid, v_ts + interval '1 hour'));
    end if;

    if v_paid is not null then
      v_method := case when v_channel = 'pdv' then public.demo_pick(array['pix', 'pix', 'cartao_credito', 'cartao_credito', 'cartao_debito', 'dinheiro'])
                       else public.demo_pick(array['pix', 'pix', 'pix', 'link', 'boleto', 'cartao_credito']) end;
      insert into public.payments (store_id, order_id, method, amount_cents, installments, received_by, cash_session_id, paid_at, is_demo, created_at)
      values (p_store, v_order, v_method, v_subtotal - v_discount + v_shipping,
              case when v_method = 'cartao_credito' then 1 + floor(random() * 3)::int else 1 end,
              coalesce(v_seller, p_cashier), case when v_channel = 'pdv' then v_session end, v_paid, true, v_paid);
      insert into public.stock_movements (store_id, variant_id, type, qty, origin, reference, order_id, user_id, is_demo, created_at)
      select p_store, oi.variant_id, case when v_channel = 'pdv' then 'saida_pdv' else 'saida_pedido' end::public.movement_type,
             -oi.qty, case when v_channel = 'pdv' then 'pdv' else 'pedido' end, '#' || o.number, v_order, coalesce(v_seller, p_cashier), true, v_paid
        from public.order_items oi join public.orders o on o.id = oi.order_id
       where oi.order_id = v_order;
      insert into public.order_item_costs (order_item_id, store_id, unit_cost_cents)
      select oi.id, p_store, public.variant_cost(oi.variant_id) from public.order_items oi where oi.order_id = v_order;
      update public.customers set first_order_at = coalesce(first_order_at, v_paid),
                                  last_order_at = greatest(coalesce(last_order_at, v_paid), v_paid)
       where id = v_customer.id;
    end if;
    v_total := v_total + 1;
  end loop;

  -- fecha caixa (contado = esperado)
  if v_age > 0 then
    update public.cash_sessions set
      closed_at = p_day::timestamp at time zone 'America/Sao_Paulo' + interval '18 hours 30 minutes',
      closed_by = p_cashier,
      expected_cents = 20000 + coalesce((select sum(amount_cents - change_cents) from public.payments
                                          where cash_session_id = v_session and method = 'dinheiro'), 0),
      counted_cents = 20000 + coalesce((select sum(amount_cents - change_cents) from public.payments
                                         where cash_session_id = v_session and method = 'dinheiro'), 0),
      difference_cents = 0
    where id = v_session;
  end if;

  -- reservas dos pedidos em aberto
  perform public.refresh_reserved(array(select oi.variant_id from public.order_items oi join public.orders o on o.id = oi.order_id
                                         where o.store_id = p_store and o.status in ('rascunho', 'aguardando_pagamento')
                                           and public.sp_date(o.created_at) = p_day));

  -- eventos Meta simulados (nunca enviados de verdade: is_demo)
  update public.meta_events_queue q set
    status = case when not c.marketing_consent then 'skipped'
                  when random() < 0.06 then 'failed' else 'sent' end,
    attempts = 1,
    test_mode = true,
    sent_at = case when c.marketing_consent then q.event_time + interval '4 minutes' end,
    last_error = case when not c.marketing_consent then 'Sem consentimento LGPD' end,
    response = jsonb_build_object('simulated', true, 'events_received', 1)
  from public.customers c
  where c.id = q.customer_id and q.store_id = p_store and q.is_demo and q.status = 'pending'
    and public.sp_date(q.event_time) <= p_day;
  update public.meta_events_queue set last_error = 'Simulado: (#100) Invalid parameter — teste de falha'
   where store_id = p_store and is_demo and status = 'failed' and last_error is null;

  return v_total;
end;
$$;

-- ---------- metas, comissões, investimento ----------
create or replace function public.seed_demo_finish(p_store uuid, p_sellers uuid[], p_start date, p_today date)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  m date;
  s uuid;
  i int;
  v_campaigns text[] := array['CTWA | Lojistas | Lookalike', 'Conversão | Coleção Inverno', 'CTWA | Remarketing 30d', 'Leads | Atacado Nordeste'];
  c text;
begin
  perform setseed(0.77);
  foreach s in array p_sellers loop
    insert into public.commission_rules (store_id, seller_id, rate_bps, goal_bonus_bps, goal_bonus_fixed_cents, is_demo)
    values (p_store, s, 300, 50, 0, true)
    on conflict (store_id, seller_id) do update set rate_bps = 300;
  end loop;
  m := date_trunc('month', p_start)::date;
  while m <= date_trunc('month', p_today)::date loop
    insert into public.goals (store_id, seller_id, month, amount_cents, is_demo)
    values (p_store, null, m, 10000000, true)
    on conflict (store_id, month, coalesce(seller_id, '00000000-0000-0000-0000-000000000000'::uuid)) do update set amount_cents = excluded.amount_cents;
    i := 0;
    foreach s in array p_sellers loop
      i := i + 1;
      insert into public.goals (store_id, seller_id, month, amount_cents, is_demo)
      values (p_store, s, m, 10000000 / cardinality(p_sellers) + case when i <= 10000000 % cardinality(p_sellers) then 1 else 0 end, true)
      on conflict (store_id, month, coalesce(seller_id, '00000000-0000-0000-0000-000000000000'::uuid)) do update set amount_cents = excluded.amount_cents;
    end loop;
    foreach c in array v_campaigns loop
      insert into public.campaign_spend (store_id, campaign_id, campaign_name, month, amount_cents, is_demo)
      values (p_store, '12020' || array_position(v_campaigns, c), c, m, (80000 + floor(random() * 220000))::bigint, true)
      on conflict (store_id, campaign_name, month) do nothing;
    end loop;
    m := (m + interval '1 month')::date;
  end loop;
  -- alguns ajustes/avarias para o histórico
  insert into public.stock_movements (store_id, variant_id, type, qty, origin, reference, note, is_demo, created_at)
  select p_store, v.id, 'saida_avaria', -1, 'ajuste', null, 'Peça com defeito de lavagem', true, now() - interval '12 days'
    from public.product_variants v
   where v.store_id = p_store and v.is_demo
     and (select on_hand from public.stock_balances where variant_id = v.id) > 2
   order by v.sku limit 6;
  perform public.refresh_rfm();
end;
$$;

-- ---------- limpeza ----------
create or replace function public.clear_demo(p_store uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare v_orders int; v_products int; v_customers int;
begin
  perform set_config('app.allow_ledger_purge', 'on', true);
  delete from public.meta_events_queue where store_id = p_store and is_demo;
  delete from public.campaign_spend where store_id = p_store and is_demo;
  delete from public.audit_log where store_id = p_store and is_demo;
  with d as (delete from public.orders where store_id = p_store and is_demo returning 1) select count(*) into v_orders from d;
  delete from public.cash_sessions where store_id = p_store and is_demo;
  -- produtos demo que já aparecem em pedidos reais ficam inativos (não podem ser apagados)
  delete from public.stock_movements m where m.store_id = p_store and (m.is_demo or m.variant_id in (
    select v.id from public.product_variants v join public.products p on p.id = v.product_id
     where p.is_demo and not exists (select 1 from public.order_items oi where oi.product_id = p.id)));
  delete from public.inventory_counts where store_id = p_store and is_demo;
  with d as (delete from public.customers where store_id = p_store and is_demo returning 1) select count(*) into v_customers from d;
  with d as (delete from public.products p where p.store_id = p_store and p.is_demo
               and not exists (select 1 from public.order_items oi where oi.product_id = p.id) returning 1)
  select count(*) into v_products from d;
  update public.products set active = false where store_id = p_store and is_demo;
  delete from public.suppliers where store_id = p_store and is_demo;
  delete from public.collections where store_id = p_store and is_demo;
  delete from public.goals where store_id = p_store and is_demo;
  delete from public.commission_rules where store_id = p_store and is_demo;
  -- recalcula saldos a partir do ledger restante
  update public.stock_balances b set
    on_hand = coalesce((select sum(qty) from public.stock_movements m where m.variant_id = b.variant_id), 0)
  where b.store_id = p_store;
  perform public.refresh_reserved(array(select variant_id from public.stock_balances where store_id = p_store));
  perform public.refresh_rfm();
  return jsonb_build_object('orders', v_orders, 'products', v_products, 'customers', v_customers);
end;
$$;

revoke execute on function public.seed_demo_catalog(uuid, uuid, date) from public, anon, authenticated;
revoke execute on function public.seed_demo_customers(uuid, uuid[], int, date) from public, anon, authenticated;
revoke execute on function public.seed_demo_day(uuid, date, uuid[], uuid, uuid, date) from public, anon, authenticated;
revoke execute on function public.seed_demo_finish(uuid, uuid[], date, date) from public, anon, authenticated;
revoke execute on function public.clear_demo(uuid) from public, anon, authenticated;
grant execute on function public.seed_demo_catalog(uuid, uuid, date) to service_role;
grant execute on function public.seed_demo_customers(uuid, uuid[], int, date) to service_role;
grant execute on function public.seed_demo_day(uuid, date, uuid[], uuid, uuid, date) to service_role;
grant execute on function public.seed_demo_finish(uuid, uuid[], date, date) to service_role;
grant execute on function public.clear_demo(uuid) to service_role;
