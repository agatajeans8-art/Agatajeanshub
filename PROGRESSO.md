# Progresso — AgataHub Jeans

Retome lendo este arquivo e `git log`.

## Fase atual: 1 — Fundação (em andamento)

### Feito
- Referências copiadas para `/referencias` (DS completo em `referencias/ds`).
- Logo extraído do PDF em vetor: `public/brand/agata-logo-{white,navy}.svg`, ícones PWA em `public/icons`.
- Tokens Agata (`src/styles/tokens.css`) + Tailwind v4 mapeado só para tokens (`src/app/globals.css`).
- Regras de negócio em `src/lib` (dinheiro, datas SP, períodos, EAN-13, SKU, pedidos/atacado, metas, RFM, WhatsApp, CPF/CNPJ, perfis).
- Schema completo em `supabase/migrations` (11 migrations): núcleo, catálogo, estoque (ledger + saldo + reserva + inventário),
  clientes/atribuição, pedidos (RPCs save/status/pagamento/bipagem/link público), PDV (caixa, venda, troca), metas,
  analytics (KPIs com comparação, séries, ranking, ABC, alertas, RFM), Meta CAPI (fila + gatilhos + ROAS), plataforma, seed demo.
- Testes: 28 de banco (PGlite: RLS, fluxos, KPIs = soma do seed) + 27 unitários.
- Tipos `src/types/database.ts` gerados via PGlite.

### Próximo
- Componentes do DS em TSX, `/design`, auth, shell, CI, deploy.

## Bloqueios
- Supabase: faturas vencidas na organização (ver PENDENCIAS.md).
- GitHub: login pendente.
