# ALLE ADM — Mobile UI kit

Dashboard de vendas no celular (proposta original). Foco em consulta rápida e ações de 1 toque; tudo que é configuração/edição pesada fica no desktop.

- `index.html` — iPhone frame com app clicável; aba persiste em `localStorage`.
- `ios-frame.jsx` — moldura de dispositivo (starter).
- `MobileScreens.jsx` — `MobileHome` (período, HeroCard, KPIs em carrossel, vendas por hora, meta, top vendedores, alerta de estoque), `MobileOrders` (busca, filtros, cards de pedido), `MobileStock` (repor agora), `MobileTeam` (metas por vendedor).
- `MobileApp.jsx` — tab bar com botão central "+ Nova venda" (lime), bottom sheet de pedido, toast no topo.
- Reaproveita `../adm-desktop/data.jsx`.

Regras mobile: alvos ≥ 44px, 1 coluna, padding lateral 16px, KPIs em scroll horizontal, tab bar 72px com blur.
