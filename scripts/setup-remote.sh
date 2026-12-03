#!/usr/bin/env bash
# Configura o projeto remoto (Supabase + Vercel) depois que o projeto Supabase existir.
# Uso: PROJECT_REF=xxxx ./scripts/setup-remote.sh
# Lê segredos de .env.local. Não imprime valores sensíveis.
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="$HOME/.local/bin:$PATH"
set -a; source .env.local; set +a
: "${PROJECT_REF:?Informe PROJECT_REF}"

echo "→ Linkando Supabase ($PROJECT_REF)"
supabase link --project-ref "$PROJECT_REF" -p "$SUPABASE_DB_PASSWORD"

echo "→ Aplicando migrations"
supabase db push -p "$SUPABASE_DB_PASSWORD" --include-all

echo "→ Chaves da API"
KEYS_JSON=$(supabase projects api-keys --project-ref "$PROJECT_REF" -o json)
ANON=$(echo "$KEYS_JSON" | node -e 'const k=JSON.parse(require("fs").readFileSync(0));console.log((k.find(x=>x.name==="anon")||{}).api_key||"")')
SERVICE=$(echo "$KEYS_JSON" | node -e 'const k=JSON.parse(require("fs").readFileSync(0));console.log((k.find(x=>x.name==="service_role")||{}).api_key||"")')
URL="https://$PROJECT_REF.supabase.co"
node -e '
const fs=require("fs");let s=fs.readFileSync(".env.local","utf8");
const set=(k,v)=>{s=new RegExp("^"+k+"=.*$","m").test(s)?s.replace(new RegExp("^"+k+"=.*$","m"),k+"="+v):s+"\n"+k+"="+v};
set("NEXT_PUBLIC_SUPABASE_URL",process.argv[1]);set("NEXT_PUBLIC_SUPABASE_ANON_KEY",process.argv[2]);set("SUPABASE_SERVICE_ROLE_KEY",process.argv[3]);
fs.writeFileSync(".env.local",s);' "$URL" "$ANON" "$SERVICE"

echo "→ Tipos oficiais"
supabase gen types typescript --linked --schema public > src/types/database.ts

echo "→ Secrets da Edge Function"
supabase secrets set --project-ref "$PROJECT_REF" \
  CRON_SECRET="$CRON_SECRET" META_GRAPH_API_VERSION="${META_GRAPH_API_VERSION:-v27.0}" \
  META_PIXEL_ID="${META_PIXEL_ID:-}" META_CAPI_ACCESS_TOKEN="${META_CAPI_ACCESS_TOKEN:-}" \
  META_WABA_ID="${META_WABA_ID:-}" META_TEST_EVENT_CODE="${META_TEST_EVENT_CODE:-}" >/dev/null

echo "→ Deploy da Edge Function meta-capi"
supabase functions deploy meta-capi --project-ref "$PROJECT_REF" --no-verify-jwt

echo "→ Vault (URL do projeto e CRON_SECRET para o pg_cron)"
cat > /tmp/agatahub_vault.sql <<SQL
select vault.create_secret('$URL', 'agatahub_project_url') where not exists (select 1 from vault.secrets where name = 'agatahub_project_url');
select vault.create_secret('$CRON_SECRET', 'agatahub_cron_secret') where not exists (select 1 from vault.secrets where name = 'agatahub_cron_secret');
select public.bootstrap_store('$NEXT_PUBLIC_STORE_ID'::uuid, 'Agata Jeans Wear');
SQL
supabase db query --remote -f /tmp/agatahub_vault.sql >/dev/null
rm -f /tmp/agatahub_vault.sql

echo "→ Auth: URL do site"
echo "  Configure em Supabase > Auth > URL Configuration: Site URL = \$NEXT_PUBLIC_SITE_URL e redirect /auth/callback"

echo "Pronto. Rode 'npm run seed:demo' para os dados de demonstração."
