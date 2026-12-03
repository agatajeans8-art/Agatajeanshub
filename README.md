# AgataHub Jeans

Sistema de gestão da **Agata Jeans Wear** (atacado de jeans feminino): PDV, pedidos do WhatsApp com kanban em tempo real,
estoque com ledger e bipagem, clientes com matriz RFM, painéis com comparação de períodos, metas e comissões, e retorno de
conversões ao Meta (Conversions API, inclusive Click-to-WhatsApp).

## Stack

Next.js 15 (App Router, RSC, Server Actions) · TypeScript strict · Supabase (Postgres + RLS, Auth, Storage, Realtime,
Edge Functions, pg_cron) · Tailwind v4 mapeado para os tokens do design system · Lucide · react-hook-form + zod ·
Vitest + PGlite (testes de banco/RLS sem Docker) · Playwright · oxlint + Prettier.

## Rodar localmente

```bash
npm install
cp .env.example .env.local      # preencha (ou rode scripts/setup-remote.sh, que preenche as chaves da Supabase)
npm run dev                     # http://localhost:3000  (sem Supabase, só /login e /design funcionam)
```

| Comando                                     | O que faz                                                                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `npm run ci`                                | lint (oxlint + tokens do DS) + typecheck + testes                                                                        |
| `npm test`                                  | unitários + banco/RLS (todas as migrations aplicadas num Postgres em memória)                                            |
| `npm run test:e2e`                          | Playwright (1440 px e 390 px). No macOS 13: `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"` |
| `npm run db:types:local`                    | gera `src/types/database.ts` a partir das migrations (sem Docker)                                                        |
| `npm run db:types`                          | gera os tipos oficiais do projeto linkado                                                                                |
| `PROJECT_REF=xxx ./scripts/setup-remote.sh` | linka a Supabase, aplica migrations, secrets, Edge Function, Vault                                                       |
| `npm run seed:demo` / `npm run seed:clear`  | dados de demonstração (removíveis)                                                                                       |

## Estrutura

- `supabase/migrations` — schema versionado (RLS em todas as tabelas; custo/margem em tabelas restritas).
- `supabase/functions/meta-capi` — envio da fila de eventos à Conversions API (pg_cron a cada 5 min).
- `src/app/(app)` — área de gestão (admin, gerente, caixa, estoque). `src/app/vendedora` — painel da vendedora.
- `src/app/p/[token]` — link público do pedido. `src/app/w` — link rastreado de anúncio. `src/app/design` — design system.
- `src/components/ui` — componentes do design system (marca Agata). `src/lib` — regras de negócio puras (testadas).

## Perfis

Admin (tudo) · Gerente (tudo menos usuários/sensíveis/margem) · Vendedora (só os dela, sem custo) · Caixa (PDV) ·
Estoque e expedição. Tudo garantido no banco por RLS e RPCs `security definer` com checagem de perfil.

Veja `PROGRESSO.md` e `PENDENCIAS.md`.
