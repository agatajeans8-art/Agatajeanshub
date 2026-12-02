# ALLE Fitness — Design System (ALLE ADM)

Sistema visual para o **ALLE ADM**, o sistema de gestão interno da ALLE Fitness: **vendas, comercial, estoque, financeiro, RH e marketing** em um só lugar. Clean, moderno, organizado e intuitivo — com **desktop completo** (nenhum recurso cortado) e **mobile focado no dashboard de vendas**.

## Fontes / material de origem
Nenhum codebase ou Figma foi fornecido. Fontes recebidas:
- `uploads/alle-logo-original.png` — logo oficial ALLE FITNESS (91×83 px, branco sobre preto). Única peça de marca própria.
- `uploads/AI-Finance-SaaS-tela-01…08.png` — estudo de caso "Fynix – AI Finance SaaS" (terceiros), usado **apenas como referência de direção visual**: dashboard claro, acento lime + verde-floresta profundo, cards brancos sobre cinza, tipografia Urbanist / Plus Jakarta Sans / Space Grotesk, gráficos de barras empilhadas, donut, tabelas com pills de status, versão mobile.
  - Valores lidos da referência: lime `#9FE870`, verde profundo `#062F28`, cinza `#787878`, branco `#FFFFFF`; fontes Space Grotesk, Urbanist, Plus Jakarta Sans.
  - Nada da marca Fynix (logo, nome, ilustração 3D) foi copiado. A identidade é ALLE.

> ⚠️ Não existe UI real do ALLE ADM ainda. Os UI kits deste sistema são **propostas originais** construídas sobre a linguagem visual da referência — não recriações de um produto existente.

## Produtos / superfícies
1. **ALLE ADM — Desktop** (`ui_kits/adm-desktop/`): sidebar + topbar + módulos Dashboard, Vendas & Comercial, Estoque, Financeiro, RH, Marketing.
2. **ALLE ADM — Mobile** (`ui_kits/adm-mobile/`): dashboard de vendas no celular (visão geral, pedidos, metas da equipe, alertas de estoque), tab bar inferior.

---

## CONTENT FUNDAMENTALS (copy)
- **Idioma:** português do Brasil. Moeda `R$ 12.480,90` (ponto de milhar, vírgula decimal, espaço após R$). Datas `24/09/2026`, horas `14:30`. Percentual `+12,4%`.
- **Voz:** direta, calma, prestativa — um gestor organizado, não um vendedor. Frases curtas. Sem jargão financeiro desnecessário.
- **Pessoa:** fala com o usuário em **"você"** (implícito, quase sempre omitido): "Acompanhe suas vendas em tempo real". O sistema não fala em 1ª pessoa, exceto o assistente ("Como posso ajudar?").
- **Casing:** *Sentence case* em tudo — títulos, botões, menus ("Nova venda", "Exportar relatório", "Este mês"). Nunca CAIXA ALTA em botões. Overline de seção de menu pode ser em caps pequenas ("MENU PRINCIPAL") com tracking.
- **Títulos de página** = nome do módulo + subtítulo entre aspas curvas, herdado da referência: **Vendas** — "Acompanhe pedidos, metas e desempenho da equipe."
- **Botões:** verbo no infinitivo ou imperativo curto: "Nova venda", "Exportar", "Filtrar", "Salvar alterações", "Repor estoque". Setas ↗ / → em CTAs de navegação ("Ver relatório →").
- **Status:** substantivo/particípio de 1 palavra: Pago, Pendente, Cancelado, Em separação, Enviado, Entregue, Ativo, Férias, Baixo estoque, Esgotado.
- **Números são protagonistas:** rótulo pequeno cinza em cima, número grande escuro embaixo ("Faturamento do mês" → "R$ 248.390"). Variação em pill ao lado ("+12,4%").
- **Vazios / erros:** dizem o que fazer. "Nenhum pedido hoje. Que tal criar uma campanha?" / "Não foi possível salvar. Tente novamente."
- **Emoji:** não usar na interface. Unicode só como glifo funcional (⌘, ↗, →, •).
- **Marketing/apresentação:** headline em dois pesos — trecho light + trecho semibold: "Gestão completa, **sem complicação.**"

## VISUAL FOUNDATIONS
- **Cor (v2 — monocromática):** a marca é **preto, branco e cinza**. Preto `#0A0A0A` (`--neutral-950`) = texto principal, botão primário, card herói, aba ativa, toggles, série 1 de gráfico. Cinzas `#787878`–`#E9E9E9` = texto secundário, bordas, superfícies, séries 2+. **Verde `#9FE870` só onde tem significado positivo:** status Pago/Ativo/Recebido, deltas positivos (+12,4%), entradas no fluxo de caixa, meta batida, botão "Aprovar", coluna "Fechado" do pipeline, ponto "online". Vermelho = negativo/erro/atrasado; âmbar = alerta de estoque. Preto puro também no bloco do logo.
- **Proporção de cor:** ~85% branco/cinza, ~13% preto, ≤2% verde. Se o verde aparece sem significar "positivo", remova. No máximo **um card herói preto** por tela.
- **Tipografia:** Urbanist (display, títulos, UI, KPIs — geométrica e redonda), Plus Jakarta Sans (texto corrido e células densas), Space Grotesk (SKUs, IDs, atalhos de teclado, códigos). Display em **light 300** combinado com **semibold 600** na mesma frase. KPIs em medium 500, tracking -0.02em. Moeda com sufixo/prefixo menor ("R$" em 60% do tamanho).
- **Fundos:** página `#E9E9E9` (vitrines), app `#F6F6F6`, cards `#FFFFFF`. Sem imagens full-bleed na UI. Em vitrines/marketing: painéis com **gradiente "frost"** vertical (cinza claro → cinza médio) e variação **lime-frost** (cinza → lime pálido). Sem texturas, sem padrões repetidos, sem gradientes azul-roxo.
- **Cards:** branco, raio **16px**, borda 1px `--border-subtle` OU sombra `--shadow-xs` (nunca as duas fortes). Padding 16–20px. Título 16px semibold à esquerda, controle à direita (select "Este mês ⌄", menu ⋯, botão +). Subcards internos (tiles de KPI) em raio 12px com borda 1px. Vitrines de marketing: raio 28–36px.
- **Raios:** 6 (chips/kbd) · 8 (badges, pills de tabela) · 12 (inputs, tiles, itens de menu) · 16 (cards) · 20 (card herói, sheets) · 28+ (vitrines) · pill 999 (botões, selects compactos, segmented).
- **Bordas:** finas (1px), cinza muito claro. Item selecionado: fundo `neutral-50` (tabela) ou pílula glass (menu lateral). Foco: anel preto 14% 3px (`--shadow-focus`) + borda preta.
- **Sombras:** quase planas. `xs` em cards; `md`/`lg` em modais e popovers; `glass` em botões de vidro; `glass-panel` em menus suspensos.
- **Liquid glass (pontos específicos, não em tudo):** gradiente branco translúcido (82%→46%) + borda branca 1px + highlight interno no topo + `backdrop-filter: blur(18px) saturate(180%)` (`--glass-*`, `--shadow-glass*`, `--glass-blur`). **Onde usar — desktop:** ícones da topbar, selects "Este mês ⌄" e seus menus suspensos, menus ⋯ (`Menu`), menu do avatar, item ativo da sidebar, thumb do SegmentedControl, botões sobre o card herói preto (`glass-dark`), toasts. **Mobile:** tab bar flutuante em cápsula de vidro, botões do herói, busca, bottom sheet de pedido. **Nunca** em cards de dados, tabelas ou texto longo. Overlay de modal `rgba(10,10,10,.32)` + blur 4px.
- **Layout:** sidebar fixa 248px (colapsa para 72px), topbar 64px com busca central "Buscar… ⌘F", ícones de ajuda/config e avatar. Grid de 12 colunas, gap 16px, padding 20px. Desktop mostra tudo; mobile empilha cards em 1 coluna, KPIs em carrossel horizontal, tab bar inferior 72px.
- **Gráficos:** barras arredondadas (raio 5px) preto (série 1) + cinza 400 (série 2); grid tracejado bem claro; tooltip branco sombra md. Donut preto → cinzas. Área: linha preta 2px + preenchimento 20%→0; **entradas/receita em verde** (`--chart-positive`).
- **Animação:** discreta e rápida. Hover/cores 120–180ms `ease-out`; entrada de painéis 280ms fade + translateY 4px; sem bounce exceto no toggle (spring leve). Números de KPI podem contar (count-up 600ms) no primeiro load.
- **Hover:** primário preto → `neutral-800`; glass fica mais opaco (`--glass-bg-hover`); ghost/ícone ganha `neutral-100`; linhas de tabela `neutral-25`; itens de menu `rgba(10,10,10,.06)`. **Press:** escala 0.98. **Disabled:** 45% opacidade.
- **Imagem:** fotografia de academia/atletas real, luz natural, tons neutros com toque verde; nunca filtros pesados. (Nenhuma foto fornecida — use placeholders.)

## ICONOGRAPHY
- **Estilo:** ícones de linha (outline), traço **1.75px**, cantos arredondados, 20px na UI (16px em tabelas, 24px em mobile tab bar). Ícone do item ativo de menu pode ser preenchido. Ícones de ação ficam em **botões circulares de vidro** (liquid glass) 32–44px.
- **Biblioteca:** a referência usa um set outline arredondado sem arquivos disponíveis. **Substituição:** [Lucide](https://lucide.dev) v0.469.0 via CDN (`unpkg.com/lucide@0.469.0`), mesmo peso e estilo. O componente `Icon` carrega e renderiza (`<Icon name="shopping-bag" />`). ⚠️ Substituição sinalizada — troque se a ALLE tiver um set próprio.
- **Ícones-chave por módulo:** Dashboard `layout-dashboard`, Vendas `shopping-bag`, Comercial `handshake`, Estoque `package`, Financeiro `wallet`, RH `users`, Marketing `megaphone`, Relatórios `chart-pie`, Configurações `settings`, Ajuda `circle-help`, Busca `search`, Assistente `wand-sparkles`.
- **Emoji:** nunca. **Unicode:** ⌘ em kbd, ↗ / → em CTAs, • em separadores, ⌄ evitado (use ícone `chevron-down`).
- **Logo:** `assets/logo/` — `alle-logo-black.png` (original), `alle-logo-white.png` / `alle-logo-ink.png` (transparentes, derivados do original), `alle-logo-light.png` (tinta sobre branco). Arquivo original é pequeno (91×83) — **pedir vetor (SVG/PDF) à marca.** O logo sempre aparece dentro de um quadrado preto ou como marca transparente; nunca recolorir (sem verde).

---

## Índice
- `styles.css` — ponto de entrada (só `@import`s).
- `tokens/` — `fonts.css`, `colors.css`, `typography.css`, `spacing.css` (espaço, raio, sombra, layout, motion), `base.css`.
- `assets/logo/` — variantes do logo ALLE. `assets/fonts/` — woff2 (Urbanist, Plus Jakarta Sans, Space Grotesk).
- `guidelines/` — cards de fundamentos (cores, tipo, espaço, raio, sombra, marca).
- `components/` — primitivas React:
  - `actions/` Button, IconButton
  - `forms/` Input, SearchInput, Select, Checkbox, Radio, Switch, Kbd
  - `display/` Card, Badge, Tag, Avatar, ProgressBar, DotMeter, StatCard, HeroCard
  - `navigation/` Tabs, SegmentedControl, NavItem, Menu (dropdown glass)
  - `feedback/` Dialog, Toast, Tooltip
  - `data/` DataTable, BarChart, DonutChart, AreaChart
  - `icons/` Icon
- `ui_kits/adm-desktop/` — ADM completo (desktop): Dashboard, Vendas & Comercial (pedidos, pipeline, equipe), Estoque, Financeiro, RH, Marketing. Ver `README.md` do kit.
- `ui_kits/adm-mobile/` — dashboard de vendas mobile: Início, Pedidos, Estoque, Equipe.
- Cada componente tem `.jsx` + `.d.ts` (props) + `.prompt.md` (uso) e um card `*.card.html` por pasta.
- `thumbnail.html`, `SKILL.md`.

### Adições intencionais
Sem inventário de componentes de origem; o conjunto padrão foi dimensionado para um ADM. Específicos da referência: **HeroCard** (card herói preto de saldo/faturamento), **Menu** (menu suspenso em liquid glass), **DotMeter** (medidor de 10 pontos), **StatCard** (tile de KPI com variação), **Kbd** (atalho ⌘F na busca), **Icon** (wrapper do Lucide).
