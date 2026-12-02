# ALLE ADM — Desktop UI kit

Proposta original (não há UI existente) do sistema de gestão ALLE ADM, construída com os componentes do design system e a linguagem visual da referência fornecida.

- `index.html` — app clicável: sidebar (recolhível), topbar com busca ⌘F, 6 módulos, diálogo "Nova venda", toasts. Rota persiste em `localStorage`.
- `data.jsx` — dados fictícios PT-BR (pedidos, produtos, contas, pessoas, campanhas, pipeline) + `brl()` e mapa `ALLE_TONE` de status → tom.
- `Shell.jsx` — `Sidebar`, `Topbar`, `Grid`/`Col` (12 colunas, breakpoints xl ≥1380 / lg ≥1080 / md), `ADM_NAV`.
- `DashboardScreen.jsx` — HeroCard faturamento, indicadores, margem, vendas por canal, receita por categoria, pedidos recentes, "Atenção hoje".
- `VendasScreen.jsx` — KPIs, abas Pedidos (filtros + tabela selecionável) / Pipeline comercial (kanban B2B) / Equipe & metas.
- `EstoqueScreen.jsx` — KPIs, tabela de produtos com nível vs. mínimo, "Repor agora", movimentações, diálogo de ajuste.
- `FinanceiroScreen.jsx` — saldo (HeroCard forest), resumo, fluxo de caixa (AreaChart), despesas por categoria, contas a pagar/receber.
- `RHScreen.jsx` — KPIs, colaboradores com abas, solicitações (aprovar/recusar), equipe por setor.
- `MarketingScreen.jsx` — KPIs, campanhas com orçamento e toggle de veiculação, leads por semana, taxa de recompra (DotMeter).

Responsivo: abaixo de 1080px a sidebar recolhe para ícones e o grid empilha. Para celular use o kit `adm-mobile`.
