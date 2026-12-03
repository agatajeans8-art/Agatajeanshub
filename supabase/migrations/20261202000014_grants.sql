-- =====================================================================
-- Grants explícitos para os papéis da API (projetos novos da Supabase não
-- expõem automaticamente as tabelas do schema public). A RLS continua
-- filtrando cada linha; anon não acessa tabelas (link público usa RPC).
-- =====================================================================
grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
grant execute on all functions in schema public to authenticated, service_role;

-- MV do RFM: só via rfm_scores() / v_rfm (security definer + RLS do cliente)
revoke all on public.mv_rfm from anon, authenticated;

-- funções internas continuam fechadas para o client
revoke execute on function public.refresh_reserved(uuid[]) from authenticated;
revoke execute on function public.audit(uuid, text, text, uuid, jsonb) from authenticated;
revoke execute on function public.bootstrap_store(uuid, text) from authenticated;
revoke execute on function public.seed_demo_catalog(uuid, uuid, date) from authenticated;
revoke execute on function public.seed_demo_customers(uuid, uuid[], int, date) from authenticated;
revoke execute on function public.seed_demo_day(uuid, date, uuid[], uuid, uuid, date) from authenticated;
revoke execute on function public.seed_demo_finish(uuid, uuid[], date, date) from authenticated;
revoke execute on function public.clear_demo(uuid) from authenticated;
revoke execute on function public.refresh_rfm() from authenticated;

-- o que for criado depois herda os mesmos grants
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated, service_role;
alter default privileges in schema public grant usage, select on sequences to authenticated, service_role;
alter default privileges in schema public grant execute on functions to authenticated, service_role;
