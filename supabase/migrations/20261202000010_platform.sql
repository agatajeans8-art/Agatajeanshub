-- =====================================================================
-- Plataforma: Realtime, Storage, pg_cron, bootstrap da loja, novos usuários
-- Blocos condicionais para rodar também em ambientes sem essas extensões.
-- =====================================================================

-- ---------- bootstrap da loja (idempotente) ----------
create or replace function public.bootstrap_store(p_store uuid, p_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_grid uuid;
begin
  insert into public.stores (id, name) values (p_store, p_name) on conflict (id) do nothing;
  insert into public.size_grids (store_id, name, sizes, is_default)
  values (p_store, 'Grade 36–46', array['36', '38', '40', '42', '44', '46'], true)
  on conflict (store_id, name) do nothing;
  insert into public.size_grids (store_id, name, sizes, is_default)
  values (p_store, 'Grade 34–44', array['34', '36', '38', '40', '42', '44'], false),
         (p_store, 'Grade 36–48', array['36', '38', '40', '42', '44', '46', '48'], false),
         (p_store, 'Plus 46–54', array['46', '48', '50', '52', '54'], false),
         (p_store, 'Letras PP–GG', array['PP', 'P', 'M', 'G', 'GG'], false)
  on conflict (store_id, name) do nothing;
  select id into v_grid from public.size_grids where store_id = p_store and name = 'Grade 36–46';
  insert into public.settings (store_id, default_grid_id) values (p_store, v_grid)
  on conflict (store_id) do nothing;
  insert into public.categories (store_id, name, sort) values
    (p_store, 'Calças', 1), (p_store, 'Shorts', 2), (p_store, 'Saias', 3),
    (p_store, 'Jaquetas', 4), (p_store, 'Macacões', 5), (p_store, 'Coletes', 6)
  on conflict (store_id, name) do nothing;
end;
$$;
revoke execute on function public.bootstrap_store(uuid, text) from public, anon, authenticated;
grant execute on function public.bootstrap_store(uuid, text) to service_role;

-- ---------- perfil automático para usuários criados com metadados ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.raw_user_meta_data ? 'store_id' then
    insert into public.profiles (id, store_id, full_name, email, role, phone)
    values (new.id,
            (new.raw_user_meta_data ->> 'store_id')::uuid,
            coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
            new.email,
            coalesce(new.raw_user_meta_data ->> 'role', 'vendedora')::public.app_role,
            new.raw_user_meta_data ->> 'phone')
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Realtime (kanban e painel ao vivo) ----------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.orders;
    alter publication supabase_realtime add table public.stock_balances;
  end if;
end $$;

-- ---------- Storage ----------
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage')
     and exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'buckets') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('product-images', 'product-images', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
    on conflict (id) do nothing;
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('payment-proofs', 'payment-proofs', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
    on conflict (id) do nothing;

    -- caminhos: {store_id}/...
    execute $p$create policy "product images read" on storage.objects for select to public
      using (bucket_id = 'product-images')$p$;
    execute $p$create policy "product images write" on storage.objects for insert to authenticated
      with check (bucket_id = 'product-images' and (storage.foldername(name))[1] = public.auth_store()::text
                  and public.has_role('admin', 'gerente', 'estoque'))$p$;
    execute $p$create policy "product images delete" on storage.objects for delete to authenticated
      using (bucket_id = 'product-images' and (storage.foldername(name))[1] = public.auth_store()::text
             and public.has_role('admin', 'gerente', 'estoque'))$p$;
    execute $p$create policy "proofs read" on storage.objects for select to authenticated
      using (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = public.auth_store()::text)$p$;
    execute $p$create policy "proofs write" on storage.objects for insert to authenticated
      with check (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = public.auth_store()::text
                  and public.has_role('admin', 'gerente', 'vendedora', 'caixa'))$p$;
  end if;
end $$;

-- ---------- pg_cron ----------
-- RFM às 03:00 (SP) = 06:00 UTC; fila do Meta a cada 5 min (via pg_net → Edge Function).
-- A URL do projeto e o CRON_SECRET ficam no Vault (ver scripts/setup-remote.sh).
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('agatahub-refresh-rfm', '0 6 * * *', 'select public.refresh_rfm()');
    if exists (select 1 from pg_available_extensions where name = 'pg_net') then
      create extension if not exists pg_net;
      perform cron.schedule('agatahub-meta-capi', '*/5 * * * *', $job$
        select net.http_post(
          url := (select decrypted_secret from vault.decrypted_secrets where name = 'agatahub_project_url') || '/functions/v1/meta-capi',
          headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'agatahub_cron_secret')),
          body := '{}'::jsonb,
          timeout_milliseconds := 30000)
        where exists (select 1 from public.meta_events_queue where status = 'pending' and next_attempt_at <= now())
      $job$);
    end if;
  end if;
end $$;

-- ---------- grants de execução ----------
revoke execute on function public.refresh_rfm() from public, anon;
revoke execute on function public.refresh_reserved(uuid[]) from public, anon, authenticated;
revoke execute on function public.audit(uuid, text, text, uuid, jsonb) from public, anon, authenticated;
revoke execute on function public.price_ref_lines(uuid, jsonb) from anon;
