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

## Publicado (03/12/2026)
- **Produção:** https://agatahub-jeans.vercel.app (funções na região gru1, São Paulo).
- **GitHub:** https://github.com/agatajeans8-art/Agatajeanshub (`main`, CI verde).
- **Supabase:** projeto "Agata-jeans-hub" (`jbasvxjqhuxlywlittpo`, sa-east-1).
  - 14 migrations aplicadas e registradas em `supabase_migrations.schema_migrations`.
  - pg_cron: `agatahub-refresh-rfm` (03:00) e `agatahub-meta-capi` (5 min). Vault com URL do projeto e segredo do cron.
  - Storage: buckets `product-images` e `payment-proofs` com policies. Realtime: `orders`, `stock_balances`.
  - Edge Function `meta-capi` publicada (recusa sem o segredo; processa a fila com ele; chamada via pg_net ok).
  - Seed demo: 40 REFs / 582 variações, 150 lojistas, 1.817 pedidos (6 meses), 7 usuários (`.demo-credentials.json`, fora do Git).
  - Conferido: valor do mês no painel = soma dos pedidos pagos; saldo = ledger; nenhum saldo negativo.
- **E2E na produção:** 17 testes passando (1440 px e 390 px): painel, entrada de estoque, PDV com Pix, pedido do
  WhatsApp até o envio, vendedora isolada e nenhuma tela com rolagem horizontal no celular.

## Correções feitas durante a publicação
- Grants explícitos (migration 14): projetos novos da Supabase não expõem tabelas do `public` automaticamente.
- Layout mobile: itens de grid sem `min-width: 0` e inputs `sr-only` sem ancestral posicionado esticavam a página.
- Supabase CLI v3 exige `--remote`: `setup-remote.sh` e scripts do npm ajustados.

## Pendências
Ver PENDENCIAS.md.

## Performance (03/12/2026)
Medido em produção (Vercel gru1 + Supabase Nano sa-east-1), admin, navegação pelo menu, mediana:

| Tela | Antes | Depois |
|---|---|---|
| Login → painel | 10,6 s | 2,3 s |
| Painel (todos os cards) | 9,3 s | 0,73 s (tela aparece em 0,26 s) |
| Produtos | 8,9 s | 0,40 s |
| Estoque | 2,6 s | 0,49 s |
| Análise de estoque (carga) | 9,2 s | 0,48 s |
| Pedidos | 1,5 s | 0,62 s |
| PDV | 1,1 s | 0,46 s |
| Clientes | 1,2 s | 0,41 s |
| Metas / Marketing / Configurações | 1,0–1,7 s | 0,40–0,52 s |
| Vendedora (5 telas) | 0,7–1,6 s | 0,15–0,63 s |

Causas corrigidas: RLS avaliada por linha (policies com `(select …)`), views varrendo pedidos (agregados
diários `sales_daily`/`sales_daily_items` por trigger), layout recalculando meta a cada clique (cache 30 s),
`getUser` no middleware e em cada tela (`getClaims` local + perfil em cache), consultas em cascata, listas sem
paginação (50/página), payloads grandes (alertas 353 KB → colunas mínimas), Realtime sem debounce.
Ferramentas: `scripts/perf/measure.mjs` (produção) e `PERF_LOG=1` (tempo de cada consulta no servidor).

## Entrega (03/12/2026)
- Produção zerada para uso real (função `reset_store_data`, migration 18): 1.823 pedidos, 40 produtos, 150 clientes
  e 24.750 movimentações de demonstração/teste apagados; 7 usuários demo removidos.
- Mantidos: loja, configurações, grades, categorias, jobs do pg_cron, segredos do Vault, Edge Function.
- Admin real criado: agatajeans@gmail.com. Verificado: login, painel em R$ 0,00 e 25 telas sem erro.
- Proteções: testes E2E que criam dados exigem `E2E_ALLOW_WRITES=1`; `seed:demo` pede confirmação.
