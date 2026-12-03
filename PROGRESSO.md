# Progresso — AgataHub Jeans

Retome lendo este arquivo e `git log`.

## Status: fases 1 a 8 construídas e testadas localmente. Falta só publicar (bloqueios de conta abaixo).

| Fase | Situação |
|---|---|
| 1. Fundação (tokens Agata, /design, auth, shell, PWA, CI) | ✅ |
| 2. Produtos e estoque (grade, SKU/EAN, etiquetas PDF, ledger, bipagem, inventário, alertas, ABC, giro) | ✅ |
| 3. Pedidos do WhatsApp (grade, reserva, kanban realtime, link público, pagamento, separação, romaneio, comissão) | ✅ |
| 4. PDV (bipagem, pagamentos múltiplos, troco, atalhos, caixa, comprovante 80 mm, trocas) | ✅ |
| 5. Clientes e RFM (LGPD, atribuição, ficha com previsão, matriz, reativação no WhatsApp) | ✅ |
| 6. Painéis (gestão com todas as comparações, vendedora, metas e comissões) | ✅ |
| 7. Meta CAPI (fbc/fbp/UTM/ctwa_clid, webhook, link rastreado, fila com backoff, Edge Function, Marketing/ROAS) | ✅ |
| 8. Relatórios CSV/XLSX, auditoria, configurações, PWA, E2E, índices, testes de RLS | ✅ |

## Verificação
- `npm run ci`: lint + tokens do DS + typecheck + **61 testes** (unitários, RLS por perfil, fluxos de pedido/PDV/inventário,
  KPIs do painel = soma dos pedidos pagos do seed, atribuição CTWA).
- `next build` ok. E2E das telas públicas ok em 1440 px e 390 px (fluxos autenticados rodam com banco + credenciais).

## Publicado
- Vercel (produção, sem banco ainda): https://agatahub-jeans.vercel.app — `/login` e `/design` no ar.
  Variáveis já cadastradas: NEXT_PUBLIC_STORE_ID, NEXT_PUBLIC_SITE_URL, CRON_SECRET, META_GRAPH_API_VERSION, META_WEBHOOK_VERIFY_TOKEN.

## Para concluir a publicação (assim que as contas destravarem)
1. Supabase: `PROJECT_REF=<ref> ./scripts/setup-remote.sh` e `npm run seed:demo`.
2. GitHub: `gh repo create agatahub-jeans --private --source=. --remote=origin --push`.
3. Vercel: conectar o repositório (`vercel git connect`) e adicionar NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY (+ Meta) nos 3 ambientes; redeploy.

## Bloqueios
- Supabase: faturas vencidas na organização (ver PENDENCIAS.md).
- GitHub: login pendente.
