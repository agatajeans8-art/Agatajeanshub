'use client';

import { Home, LogOut, Package, Plus, ShoppingBag, User, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Avatar, ButtonLink, Menu } from '@/components/ui';
import { cn } from '@/lib/cn';

const TABS = [
  { href: '/vendedora', label: 'Início', icon: Home, exact: true },
  { href: '/vendedora/pedidos', label: 'Pedidos', icon: ShoppingBag },
  { href: '/vendedora/clientes', label: 'Clientes', icon: Users },
  { href: '/vendedora/estoque', label: 'Estoque', icon: Package },
];

export function SellerShell({
  name,
  avatar,
  signOutAction,
  children,
}: {
  name: string;
  avatar?: string | null;
  signOutAction: () => Promise<void>;
  children: ReactNode;
}) {
  const path = usePathname();
  const active = (t: (typeof TABS)[number]) => (t.exact ? path === t.href : path.startsWith(t.href));
  return (
    <div className="min-h-dvh bg-app">
      <header className="no-print hero-surface sticky top-0 z-[var(--z-sticky)] border-0">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4">
          <Image src="/brand/agata-logo-white.svg" alt="Agata Jeans Wear" width={44} height={41} />
          <div className="min-w-0 flex-1">
            <div className="type-caption text-fg-inverse-muted">Olá,</div>
            <div className="truncate font-display text-lg leading-tight font-semibold">
              {name.split(' ')[0]}
            </div>
          </div>
          <nav className="hidden gap-1 md:flex">
            {TABS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                className={cn(
                  'rounded-pill px-3 py-1.5 font-ui text-sm no-underline hover:no-underline',
                  active(t)
                    ? 'glass-dark font-semibold text-fg-inverse'
                    : 'text-fg-inverse-muted hover:text-fg-inverse',
                )}
              >
                {t.label}
              </Link>
            ))}
          </nav>
          <ButtonLink
            href="/vendedora/novo"
            variant="glass-dark"
            size="sm"
            iconLeft={Plus}
            className="hidden md:inline-flex"
          >
            Novo pedido
          </ButtonLink>
          <Menu
            width={210}
            trigger={<Avatar name={name} src={avatar} size={36} ring />}
            items={[
              { header: `${name} · Vendedora` },
              { icon: User, label: 'Meu perfil', href: '/perfil' },
              { divider: true },
              { icon: LogOut, label: 'Sair', danger: true, onClick: () => void signOutAction() },
            ]}
          />
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl p-4 pb-32 md:pb-8">{children}</main>
      <nav className="no-print glass fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-[var(--z-sticky)] flex h-16 items-center justify-around rounded-pill px-2 md:hidden">
        {TABS.slice(0, 2).map((t) => (
          <TabLink key={t.href} t={t} on={active(t)} />
        ))}
        <Link
          href="/vendedora/novo"
          aria-label="Novo pedido"
          className="-mt-8 flex size-16 flex-none items-center justify-center rounded-pill bg-brand text-fg-inverse shadow-lg ring-4 ring-[var(--surface-app)] no-underline"
        >
          <Plus size={28} />
        </Link>
        {TABS.slice(2).map((t) => (
          <TabLink key={t.href} t={t} on={active(t)} />
        ))}
      </nav>
    </div>
  );
}

function TabLink({ t, on }: { t: (typeof TABS)[number]; on: boolean }) {
  const I = t.icon;
  return (
    <Link
      href={t.href}
      className={cn(
        'flex flex-1 flex-col items-center gap-0.5 py-1.5 font-ui text-2xs no-underline hover:no-underline',
        on ? 'font-semibold text-navy-800' : 'font-medium text-neutral-600',
      )}
    >
      <I size={22} strokeWidth={on ? 2.1 : 1.75} />
      {t.label}
    </Link>
  );
}
