import {
  ChartPie,
  ClipboardList,
  LayoutDashboard,
  Megaphone,
  Package,
  ScanBarcode,
  Settings,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Target,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { can, type Permission, type Role } from '@/lib/roles';

export interface NavEntry {
  href: string;
  label: string;
  icon: LucideIcon;
  perm: Permission | Permission[];
  title: string;
  subtitle: string;
  group: 'principal' | 'gestao';
}

export const NAV: NavEntry[] = [
  {
    href: '/painel',
    label: 'Painel',
    icon: LayoutDashboard,
    perm: 'dashboard',
    title: 'Painel',
    subtitle: '“Visão geral do negócio em tempo real.”',
    group: 'principal',
  },
  {
    href: '/pedidos',
    label: 'Pedidos',
    icon: ShoppingBag,
    perm: ['orders.view_all', 'orders.fulfill'],
    title: 'Pedidos',
    subtitle: '“Montagem, pagamento, separação e envio.”',
    group: 'principal',
  },
  {
    href: '/pdv',
    label: 'PDV',
    icon: ScanBarcode,
    perm: 'pdv',
    title: 'PDV',
    subtitle: '“Venda rápida no balcão.”',
    group: 'principal',
  },
  {
    href: '/produtos',
    label: 'Produtos',
    icon: Shirt,
    perm: 'products.view',
    title: 'Produtos',
    subtitle: '“Referências, grades, SKUs e etiquetas.”',
    group: 'principal',
  },
  {
    href: '/estoque',
    label: 'Estoque',
    icon: Package,
    perm: 'stock.view',
    title: 'Estoque',
    subtitle: '“Entradas, saídas, inventário e alertas.”',
    group: 'principal',
  },
  {
    href: '/clientes',
    label: 'Clientes',
    icon: Users,
    perm: 'customers.view_all',
    title: 'Clientes',
    subtitle: '“Lojistas, matriz RFM e reativação.”',
    group: 'principal',
  },
  {
    href: '/metas',
    label: 'Metas',
    icon: Target,
    perm: 'goals.edit',
    title: 'Metas e comissões',
    subtitle: '“Metas da loja e das vendedoras.”',
    group: 'gestao',
  },
  {
    href: '/marketing',
    label: 'Marketing',
    icon: Megaphone,
    perm: 'marketing',
    title: 'Marketing',
    subtitle: '“Conversões no Meta, campanhas e ROAS.”',
    group: 'gestao',
  },
  {
    href: '/relatorios',
    label: 'Relatórios',
    icon: ChartPie,
    perm: 'reports',
    title: 'Relatórios',
    subtitle: '“Exporte vendas, estoque, clientes e mais.”',
    group: 'gestao',
  },
  {
    href: '/auditoria',
    label: 'Auditoria',
    icon: ShieldCheck,
    perm: 'audit',
    title: 'Auditoria',
    subtitle: '“Ações sensíveis registradas.”',
    group: 'gestao',
  },
  {
    href: '/configuracoes',
    label: 'Configurações',
    icon: Settings,
    perm: 'settings',
    title: 'Configurações',
    subtitle: '“Loja, grades, pagamentos, usuários e integrações.”',
    group: 'gestao',
  },
];

export const EXTRA_TITLES: { prefix: string; title: string; subtitle: string }[] = [
  { prefix: '/pedidos/novo', title: 'Novo pedido', subtitle: '“Monte por grade e envie no WhatsApp.”' },
  {
    prefix: '/estoque/movimentar',
    title: 'Movimentar estoque',
    subtitle: '“Entradas e saídas por bipagem ou grade.”',
  },
  {
    prefix: '/estoque/inventario',
    title: 'Inventário',
    subtitle: '“Contagem, diferença e ajuste aprovado.”',
  },
  {
    prefix: '/estoque/analise',
    title: 'Análise de estoque',
    subtitle: '“Curva ABC, giro, parados e reposição.”',
  },
  { prefix: '/clientes/rfm', title: 'Matriz RFM', subtitle: '“Recência, frequência e valor.”' },
  { prefix: '/busca', title: 'Busca', subtitle: '“Pedidos, produtos e clientes.”' },
];

export function navFor(role: Role): NavEntry[] {
  return NAV.filter((n) => (Array.isArray(n.perm) ? n.perm.some((p) => can(role, p)) : can(role, n.perm)));
}

export function titleFor(path: string): { title: string; subtitle: string } {
  const extra = EXTRA_TITLES.find((e) => path.startsWith(e.prefix));
  if (extra) return extra;
  const n = NAV.find((x) => path === x.href || path.startsWith(x.href + '/'));
  return n ? { title: n.title, subtitle: n.subtitle } : { title: 'AgataHub', subtitle: '' };
}

export const MOBILE_ICONS = { more: ClipboardList };
