'use client';

import {
  ArrowUpRight,
  Bell,
  LogOut,
  Menu as MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  User,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import {
  Avatar,
  Button,
  ButtonLink,
  IconButton,
  Menu,
  NavItem,
  ProgressBar,
  SearchInput,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { can, ROLE_LABELS, type Role } from '@/lib/roles';
import { navFor, titleFor } from './nav';

// preferência da sidebar recolhida (localStorage) sem setState em effect
const sidebarListeners = new Set<() => void>();
function subscribeSidebar(cb: () => void) {
  sidebarListeners.add(cb);
  return () => sidebarListeners.delete(cb);
}
function readSidebar(): boolean {
  try {
    return localStorage.getItem('agata.sidebar') === '1';
  } catch {
    return false;
  }
}
function writeSidebar(v: boolean) {
  try {
    localStorage.setItem('agata.sidebar', v ? '1' : '0');
  } catch {}
  sidebarListeners.forEach((l) => l());
}

export interface ShellUser {
  name: string;
  role: Role;
  avatar?: string | null;
}

export interface ShellGoal {
  label: string;
  soldLabel: string;
  goalLabel: string;
  pct: number;
}

export function AppShell({
  user,
  goal,
  badges,
  signOutAction,
  children,
}: {
  user: ShellUser;
  goal?: ShellGoal | null;
  badges?: Partial<Record<string, number>>;
  signOutAction: () => Promise<void>;
  children: ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const collapsed = useSyncExternalStore(subscribeSidebar, readSidebar, () => false);
  const [drawer, setDrawer] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const items = navFor(user.role);
  const { title, subtitle } = titleFor(path);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  const toggle = () => writeSidebar(!collapsed);
  const isActive = (href: string) => path === href || path.startsWith(href + '/');
  const principal = items.filter((i) => i.group === 'principal');
  const gestao = items.filter((i) => i.group === 'gestao');
  const mobileTabs = principal.slice(0, 4);
  const newSale = can(user.role, 'pdv')
    ? { href: '/pdv', label: 'Nova venda' }
    : can(user.role, 'orders.create')
      ? { href: '/pedidos/novo', label: 'Novo pedido' }
      : null;

  const sidebar = (mobile: boolean) => (
    <>
      <div className="mb-1 flex h-10 items-center gap-2.5">
        <span className="flex size-10 flex-none items-center justify-center overflow-hidden rounded-[var(--radius-table)] bg-[var(--brand-logo-bg)]">
          <Image src="/brand/agata-logo-white.svg" alt="Agata Jeans Wear" width={30} height={28} />
        </span>
        {(!collapsed || mobile) && (
          <span className="flex-1 font-display text-lg leading-none font-semibold">AgataHub</span>
        )}
        {mobile ? (
          <IconButton
            icon={X}
            variant="ghost"
            size="sm"
            label="Fechar menu"
            onClick={() => setDrawer(false)}
          />
        ) : (
          !collapsed && (
            <IconButton
              icon={PanelLeftClose}
              variant="ghost"
              size="sm"
              label="Recolher menu"
              onClick={toggle}
            />
          )
        )}
      </div>
      {collapsed && !mobile && (
        <IconButton icon={PanelLeftOpen} variant="ghost" size="sm" label="Expandir menu" onClick={toggle} />
      )}
      {(!collapsed || mobile) && <div className="type-overline mt-2 px-3 text-fg-subtle">Menu principal</div>}
      {principal.map((n) => (
        <NavItem
          key={n.href}
          href={n.href}
          icon={n.icon}
          label={n.label}
          active={isActive(n.href)}
          collapsed={collapsed && !mobile}
          badge={badges?.[n.href]}
          onClick={mobile ? () => setDrawer(false) : undefined}
        />
      ))}
      {gestao.length > 0 && (!collapsed || mobile) && (
        <div className="type-overline mt-2 px-3 text-fg-subtle">Gestão</div>
      )}
      {gestao.map((n) => (
        <NavItem
          key={n.href}
          href={n.href}
          icon={n.icon}
          label={n.label}
          active={isActive(n.href)}
          collapsed={collapsed && !mobile}
          badge={badges?.[n.href]}
          onClick={mobile ? () => setDrawer(false) : undefined}
        />
      ))}
      <div className="flex-1" />
      {goal && (!collapsed || mobile) && (
        <div className="hero-surface flex flex-col gap-3 rounded-xl p-4">
          <div>
            <div className="type-caption text-fg-inverse-muted">{goal.label}</div>
            <div className="mt-1 font-display text-2xl leading-tight font-medium tracking-tight">
              {goal.soldLabel} <span className="text-sm text-fg-inverse-muted">de {goal.goalLabel}</span>
            </div>
          </div>
          <ProgressBar value={goal.pct} inverse height={6} />
          <ButtonLink href="/metas" variant="glass-dark" size="sm" iconRight={ArrowUpRight} fullWidth>
            Ver metas
          </ButtonLink>
        </div>
      )}
    </>
  );

  return (
    <div className="flex min-h-dvh bg-app">
      {/* sidebar desktop */}
      <aside
        className={cn(
          'sticky top-0 hidden h-dvh flex-none flex-col gap-2 overflow-x-hidden overflow-y-auto border-r border-line-subtle bg-app transition-[width] duration-[var(--dur-slow)] ease-out lg:flex',
          collapsed
            ? 'w-[var(--layout-sidebar-collapsed)] items-center px-3.5 py-4'
            : 'w-[var(--layout-sidebar)] p-4',
        )}
      >
        {sidebar(false)}
      </aside>

      {/* drawer mobile */}
      {drawer && (
        <div
          className="fixed inset-0 z-[var(--z-overlay)] bg-[var(--surface-overlay)] lg:hidden"
          onClick={() => setDrawer(false)}
        >
          <aside
            className="flex h-full w-[var(--layout-sidebar)] flex-col gap-2 overflow-y-auto bg-app p-4 shadow-lg animate-enter"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebar(true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-[var(--z-sticky)] flex h-[var(--layout-topbar)] items-center gap-3 border-b border-line-subtle bg-[var(--surface-topbar)] px-4 backdrop-blur-md lg:gap-4 lg:px-[var(--layout-page-pad)]">
          <IconButton
            icon={MenuIcon}
            label="Abrir menu"
            variant="ghost"
            className="lg:hidden"
            onClick={() => setDrawer(true)}
          />
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-lg leading-tight font-semibold">{title}</h1>
            {subtitle && (
              <div className="hidden truncate type-caption text-fg-muted sm:block">{subtitle}</div>
            )}
          </div>
          <form
            className="hidden w-80 xl:block"
            onSubmit={(e) => {
              e.preventDefault();
              const q = searchRef.current?.value.trim();
              if (q) router.push(`/busca?q=${encodeURIComponent(q)}`);
            }}
          >
            <SearchInput
              ref={searchRef}
              placeholder="Buscar pedidos, produtos, clientes…"
              shortcut={['⌘', 'K']}
            />
          </form>
          <IconButton
            icon={Search}
            label="Buscar"
            className="xl:hidden"
            onClick={() => router.push('/busca')}
          />
          {can(user.role, 'dashboard') && (
            <IconButton
              icon={Bell}
              label="Atenção hoje"
              className="hidden sm:inline-flex"
              onClick={() => router.push('/painel#atencao')}
            />
          )}
          {newSale && (
            <ButtonLink href={newSale.href} iconLeft={Plus} className="hidden sm:inline-flex">
              {newSale.label}
            </ButtonLink>
          )}
          <Menu
            width={230}
            trigger={<Avatar name={user.name} src={user.avatar} size={40} status="online" />}
            items={[
              { header: `${user.name} · ${ROLE_LABELS[user.role]}` },
              { icon: User, label: 'Meu perfil', href: '/perfil' },
              ...(can(user.role, 'settings')
                ? [{ icon: Settings, label: 'Configurações', href: '/configuracoes' }]
                : []),
              { divider: true },
              { icon: LogOut, label: 'Sair', danger: true, onClick: () => void signOutAction() },
            ]}
          />
        </header>

        <main className="mx-auto w-full max-w-[var(--layout-max)] flex-1 p-4 pb-28 lg:p-[var(--layout-page-pad)] lg:pb-[var(--layout-page-pad)]">
          {children}
        </main>
      </div>

      {/* tab bar mobile flutuante (cápsula de vidro) */}
      <nav className="no-print glass fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-[var(--z-sticky)] flex h-16 items-center justify-around rounded-pill px-2 lg:hidden">
        {mobileTabs.map((n) => {
          const I = n.icon;
          const on = isActive(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                'flex flex-1 flex-col items-center gap-0.5 rounded-pill py-1.5 font-ui text-2xs no-underline hover:no-underline',
                on ? 'font-semibold text-navy-800' : 'font-medium text-neutral-600',
              )}
            >
              <I size={22} strokeWidth={on ? 2.1 : 1.75} />
              {n.label}
            </Link>
          );
        })}
        {newSale && (
          <Link
            href={newSale.href}
            aria-label={newSale.label}
            className="flex size-12 flex-none items-center justify-center rounded-pill bg-brand text-fg-inverse shadow-md no-underline"
          >
            <Plus size={22} />
          </Link>
        )}
      </nav>
    </div>
  );
}

export function SignOutButton({ action }: { action: () => Promise<void> }) {
  return (
    <form action={action}>
      <Button type="submit" variant="ghost" iconLeft={LogOut}>
        Sair
      </Button>
    </form>
  );
}
