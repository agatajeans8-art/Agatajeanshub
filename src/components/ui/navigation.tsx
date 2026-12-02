'use client';

import type { LucideIcon } from 'lucide-react';
import { Ellipsis } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { IconButton } from './button';

export interface TabItem {
  id: string;
  label: ReactNode;
  count?: number;
  meta?: ReactNode;
  href?: string;
}

export function Tabs({
  items,
  value,
  onChange,
  fullWidth,
  className,
}: {
  items: TabItem[];
  value: string;
  onChange?: (id: string) => void;
  fullWidth?: boolean;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        'no-scrollbar flex overflow-x-auto [box-shadow:inset_0_-1px_0_var(--border-subtle)]',
        fullWidth ? 'gap-0' : 'gap-6',
        className,
      )}
    >
      {items.map((it) => {
        const on = it.id === value;
        const cls = cn(
          'inline-flex cursor-pointer items-center justify-center gap-1.5 border-b-2 bg-transparent px-0.5 py-2.5 font-ui text-sm leading-tight whitespace-nowrap no-underline hover:no-underline',
          'transition-colors duration-[var(--dur-fast)]',
          fullWidth && 'flex-1',
          on
            ? 'border-navy-800 font-semibold text-fg'
            : 'border-transparent font-medium text-fg-muted hover:text-fg',
        );
        const inner = (
          <>
            {it.label}
            {it.meta !== undefined && (
              <span className="font-ui text-2xs font-normal text-fg-subtle">({it.meta})</span>
            )}
            {it.count !== undefined && (
              <span
                className={cn(
                  'h-4.5 min-w-4.5 rounded-pill px-1.5 font-ui text-2xs leading-[1.125rem] font-semibold',
                  on ? 'bg-navy-800 text-fg-inverse' : 'bg-neutral-100 text-neutral-600',
                )}
              >
                {it.count}
              </span>
            )}
          </>
        );
        return it.href ? (
          <Link key={it.id} href={it.href} role="tab" aria-selected={on} className={cls}>
            {inner}
          </Link>
        ) : (
          <button
            key={it.id}
            role="tab"
            type="button"
            aria-selected={on}
            onClick={() => onChange?.(it.id)}
            className={cls}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}

export interface SegmentOption<T extends string = string> {
  value: T;
  label: ReactNode;
  icon?: LucideIcon;
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  variant = 'light',
  size = 'md',
  fullWidth,
  className,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (v: T) => void;
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
}) {
  const dark = variant === 'dark';
  return (
    <div
      role="radiogroup"
      className={cn(
        'gap-0.5 rounded-pill bg-neutral-150 p-0.75',
        fullWidth ? 'flex' : 'inline-flex',
        className,
      )}
    >
      {options.map((o) => {
        const on = o.value === value;
        const I = o.icon;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              'inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-pill border-0 font-ui leading-none whitespace-nowrap',
              'transition-[background,color] duration-[var(--dur-base)] ease-out',
              size === 'sm' ? 'h-7 px-2.5 text-xs' : 'h-8.5 px-3.5 text-sm',
              fullWidth && 'flex-1',
              on
                ? dark
                  ? 'bg-navy-800 font-semibold text-fg-inverse'
                  : '[background:var(--glass-bg-hover)] font-semibold text-fg shadow-glass'
                : 'bg-transparent font-medium text-fg-muted hover:text-fg',
            )}
          >
            {I && <I size={14} strokeWidth={1.75} aria-hidden />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function NavItem({
  href,
  icon: I,
  label,
  active,
  badge,
  collapsed,
  onClick,
}: {
  href: string;
  icon?: LucideIcon;
  label: string;
  active?: boolean;
  badge?: number | string;
  collapsed?: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      title={collapsed ? label : undefined}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex h-10 items-center gap-3 rounded-md border text-left no-underline transition-colors duration-[var(--dur-fast)] ease-out hover:no-underline',
        collapsed ? 'w-11 justify-center' : 'w-full justify-start px-3',
        active
          ? 'border-[var(--glass-border)] [background:var(--glass-bg-hover)] font-semibold text-navy-800 shadow-glass'
          : 'border-transparent font-medium text-neutral-600 hover:bg-neutral-100 hover:text-fg',
        'font-ui text-md leading-none',
      )}
    >
      {I && <I size={18} strokeWidth={active ? 2 : 1.75} aria-hidden />}
      {!collapsed && <span className="min-w-0 flex-1 truncate">{label}</span>}
      {badge !== undefined && !collapsed && (
        <span className="h-5 min-w-5 rounded-pill bg-navy-800 px-1.5 text-center font-ui text-2xs leading-5 font-semibold text-fg-inverse">
          {badge}
        </span>
      )}
      {badge !== undefined && collapsed && (
        <span className="absolute top-1.5 right-1.5 size-2 rounded-pill bg-red-500" />
      )}
    </Link>
  );
}

export interface MenuItem {
  label?: ReactNode;
  icon?: LucideIcon;
  onClick?: () => void;
  href?: string;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  divider?: boolean;
  header?: ReactNode;
}

export function Menu({
  items,
  trigger,
  label = 'Mais opções',
  align = 'right',
  width = 200,
  className,
}: {
  items: MenuItem[];
  trigger?: ReactNode;
  label?: string;
  align?: 'left' | 'right';
  width?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const d = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', d);
    document.addEventListener('keydown', k);
    return () => {
      document.removeEventListener('mousedown', d);
      document.removeEventListener('keydown', k);
    };
  }, [open]);
  return (
    <div ref={ref} className={cn('relative inline-flex', className)}>
      {trigger ? (
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="inline-flex cursor-pointer rounded-pill border-0 bg-transparent p-0"
        >
          {trigger}
        </button>
      ) : (
        <IconButton
          icon={Ellipsis}
          label={label}
          variant="ghost"
          size="sm"
          onClick={() => setOpen(!open)}
          aria-haspopup="menu"
          aria-expanded={open}
        />
      )}
      {open && (
        <div
          role="menu"
          className={cn(
            'glass-panel absolute top-full z-[var(--z-dropdown)] mt-1.5 flex flex-col gap-0.5 rounded-lg p-1.5 animate-enter',
            align === 'left' ? 'left-0' : 'right-0',
          )}
          style={{ width }}
        >
          {items.map((it, i) => {
            if (it.divider) return <div key={i} className="mx-1.5 my-1 h-px bg-[var(--glass-divider)]" />;
            if (it.header)
              return (
                <div
                  key={i}
                  className="type-overline px-2.5 pt-1.5 pb-1 text-fg-subtle normal-case tracking-normal"
                >
                  {it.header}
                </div>
              );
            const I = it.icon;
            const cls = cn(
              'flex h-9 items-center gap-2.5 rounded-sm border-0 bg-transparent px-2.5 text-left font-ui text-sm font-medium whitespace-nowrap no-underline hover:no-underline',
              it.disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer',
              it.danger ? 'text-red-600 hover:bg-red-50' : 'text-fg hover:bg-[var(--glass-item-hover)]',
            );
            const inner = (
              <>
                {I && <I size={16} strokeWidth={1.75} aria-hidden />}
                <span className="flex-1">{it.label}</span>
                {it.shortcut && (
                  <span className="font-mono text-2xs font-medium text-fg-subtle">{it.shortcut}</span>
                )}
              </>
            );
            return it.href ? (
              <Link key={i} href={it.href} role="menuitem" className={cls} onClick={() => setOpen(false)}>
                {inner}
              </Link>
            ) : (
              <button
                key={i}
                type="button"
                role="menuitem"
                disabled={it.disabled}
                className={cls}
                onClick={() => {
                  setOpen(false);
                  it.onClick?.();
                }}
              >
                {inner}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
