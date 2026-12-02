---
name: alle-fitness-design
description: Use this skill to generate well-branded interfaces and assets for ALLE Fitness (ALLE ADM management system — vendas, comercial, estoque, financeiro, RH, marketing), either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the readme.md file within this skill, and explore the other available files.
If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.
If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.

Quick reference:
- Tokens: `styles.css` → `tokens/*.css`. Marca preto/branco/cinza (`--neutral-950` #0A0A0A primário). Verde `--green-400` #9FE870 SÓ semântico (positivo/sucesso/entradas). Liquid glass via `--glass-*` / `--shadow-glass*` em botões e menus suspensos.
- Fonts: Urbanist (display/UI), Plus Jakarta Sans (body), Space Grotesk (data/mono) — woff2 in `assets/fonts/`.
- Logo: `assets/logo/` (black-square original + transparent variants). Never recolor.
- Components: `components/**` (Button (glass, glass-dark), Menu (glass dropdown), IconButton, Input, SearchInput, Select, Checkbox, Radio, Switch, Kbd, Card, HeroCard, StatCard, Badge, Tag, Avatar, ProgressBar, DotMeter, Tabs, SegmentedControl, NavItem, Dialog, Toast, Tooltip, DataTable, BarChart, DonutChart, AreaChart, Icon).
- Screens: `ui_kits/adm-desktop/` (full ADM) and `ui_kits/adm-mobile/` (sales dashboard on phone).
- Copy: PT-BR, sentence case, "você" implied, R$ 1.234,56, one-word statuses, no emoji.
