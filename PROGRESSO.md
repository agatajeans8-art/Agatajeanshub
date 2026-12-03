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
