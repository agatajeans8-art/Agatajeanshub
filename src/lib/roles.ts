export type Role = 'admin' | 'gerente' | 'vendedora' | 'caixa' | 'estoque';

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  gerente: 'Gerente',
  vendedora: 'Vendedora',
  caixa: 'Caixa',
  estoque: 'Estoque e expedição',
};

export type Permission =
  | 'dashboard'
  | 'products.view'
  | 'products.edit'
  | 'products.cost'
  | 'stock.view'
  | 'stock.move'
  | 'stock.approve'
  | 'orders.view_all'
  | 'orders.create'
  | 'orders.fulfill'
  | 'pdv'
  | 'cash'
  | 'customers.view_all'
  | 'customers.edit'
  | 'goals.edit'
  | 'marketing'
  | 'reports'
  | 'audit'
  | 'settings'
  | 'settings.sensitive'
  | 'users'
  | 'margin';

const ALL: Permission[] = [
  'dashboard',
  'products.view',
  'products.edit',
  'products.cost',
  'stock.view',
  'stock.move',
  'stock.approve',
  'orders.view_all',
  'orders.create',
  'orders.fulfill',
  'pdv',
  'cash',
  'customers.view_all',
  'customers.edit',
  'goals.edit',
  'marketing',
  'reports',
  'audit',
  'settings',
  'settings.sensitive',
  'users',
  'margin',
];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: ALL,
  gerente: ALL.filter((p) => p !== 'settings.sensitive' && p !== 'users' && p !== 'margin'),
  vendedora: ['products.view', 'stock.view', 'orders.create', 'customers.edit'],
  caixa: ['products.view', 'stock.view', 'pdv', 'cash', 'customers.edit'],
  estoque: [
    'products.view',
    'products.edit',
    'stock.view',
    'stock.move',
    'orders.fulfill',
    'orders.view_all',
  ],
};

export function can(role: Role | null | undefined, perm: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(perm);
}

/** Rota inicial por perfil. */
export function homeFor(role: Role): string {
  switch (role) {
    case 'vendedora':
      return '/vendedora';
    case 'caixa':
      return '/pdv';
    case 'estoque':
      return '/estoque';
    default:
      return '/painel';
  }
}

/** Limite de desconto (em bps) por perfil, sem senha do gerente. */
export const DEFAULT_DISCOUNT_LIMIT_BPS: Record<Role, number> = {
  admin: 10000,
  gerente: 3000,
  vendedora: 500,
  caixa: 500,
  estoque: 0,
};
