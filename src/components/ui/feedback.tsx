'use client';

import type { LucideIcon } from 'lucide-react';
import { Check, CircleX, Info, TriangleAlert, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/cn';
import { IconButton } from './button';

// ---------------- Dialog ----------------
export function Dialog({
  open,
  onClose,
  title,
  description,
  icon: I,
  children,
  footer,
  size = 'md',
  className,
}: {
  open: boolean;
  onClose?: () => void;
  title?: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  children?: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open || typeof document === 'undefined') return null;
  const max =
    size === 'sm' ? 'max-w-sm' : size === 'lg' ? 'max-w-2xl' : size === 'xl' ? 'max-w-4xl' : 'max-w-lg';
  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[var(--z-modal)] flex items-end justify-center bg-[var(--surface-overlay)] p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'relative max-h-[92dvh] w-full overflow-auto rounded-t-xl bg-card p-6 shadow-lg outline-none animate-enter sm:rounded-xl',
          max,
          className,
        )}
      >
        {onClose && (
          <IconButton
            icon={X}
            variant="ghost"
            size="sm"
            label="Fechar"
            onClick={onClose}
            className="absolute top-4 right-4"
          />
        )}
        {I && (
          <span className="mb-4 inline-flex size-11 items-center justify-center rounded-pill bg-navy-50 text-navy-800">
            <I size={20} strokeWidth={1.75} />
          </span>
        )}
        {title && <h2 className="pr-8 font-display text-xl leading-tight font-semibold">{title}</h2>}
        {description && (
          <p className="mt-1.5 type-caption text-[length:var(--text-sm)] text-fg-muted">{description}</p>
        )}
        {children && <div className={cn(title || description ? 'mt-5' : '')}>{children}</div>}
        {footer && <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

// ---------------- Toast ----------------
type ToastTone = 'success' | 'warning' | 'danger' | 'info';
const TOAST: Record<ToastTone, [LucideIcon, string]> = {
  success: [Check, 'bg-green-100 text-green-700'],
  warning: [TriangleAlert, 'bg-amber-50 text-amber-700'],
  danger: [CircleX, 'bg-red-100 text-red-600'],
  info: [Info, 'bg-sky-50 text-sky-600'],
};

export function Toast({
  tone = 'success',
  title,
  message,
  actionLabel,
  onAction,
  onClose,
  dark,
  className,
}: {
  tone?: ToastTone;
  title?: ReactNode;
  message?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  onClose?: () => void;
  dark?: boolean;
  className?: string;
}) {
  const [I, iconCls] = TOAST[tone];
  return (
    <div
      role="status"
      className={cn(
        'flex w-90 max-w-full items-start gap-3 rounded-lg py-3.5 pr-3.5 pl-4 shadow-lg animate-enter',
        dark ? 'bg-navy-800 text-fg-inverse' : 'glass-panel text-fg',
        className,
      )}
    >
      <span className={cn('inline-flex size-8 flex-none items-center justify-center rounded-pill', iconCls)}>
        <I size={16} strokeWidth={2.25} />
      </span>
      <div className="min-w-0 flex-1 pt-px">
        {title && <div className="font-ui text-md leading-snug font-semibold">{title}</div>}
        {message && (
          <div
            className={cn(
              'mt-0.5 font-body text-sm leading-snug',
              dark ? 'text-fg-inverse-muted' : 'text-fg-muted',
            )}
          >
            {message}
          </div>
        )}
        {actionLabel && (
          <button
            type="button"
            onClick={onAction}
            className="mt-2 cursor-pointer border-0 bg-transparent p-0 font-ui text-sm font-semibold underline underline-offset-3"
          >
            {actionLabel} →
          </button>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          aria-label="Fechar"
          onClick={onClose}
          className="inline-flex cursor-pointer rounded-xs border-0 bg-transparent p-1 opacity-60 hover:opacity-100"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

interface ToastMsg {
  id: number;
  tone: ToastTone;
  title: ReactNode;
  message?: ReactNode;
}
const ToastCtx = createContext<{ show: (t: Omit<ToastMsg, 'id'>) => void } | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastMsg[]>([]);
  const show = useCallback((t: Omit<ToastMsg, 'id'>) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { ...t, id }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), t.tone === 'danger' ? 7000 : 4000);
  }, []);
  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-24 left-4 z-[var(--z-toast)] flex flex-col items-end gap-2 lg:bottom-6">
        {items.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast
              tone={t.tone}
              title={t.title}
              message={t.message}
              onClose={() => setItems((x) => x.filter((i) => i.id !== t.id))}
            />
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  return {
    success: (title: ReactNode, message?: ReactNode) => ctx?.show({ tone: 'success', title, message }),
    error: (title: ReactNode, message?: ReactNode) => ctx?.show({ tone: 'danger', title, message }),
    warning: (title: ReactNode, message?: ReactNode) => ctx?.show({ tone: 'warning', title, message }),
    info: (title: ReactNode, message?: ReactNode) => ctx?.show({ tone: 'info', title, message }),
  };
}

// ---------------- Tooltip ----------------
export function Tooltip({
  label,
  children,
  side = 'top',
  className,
}: {
  label: ReactNode;
  children: ReactNode;
  side?: 'top' | 'bottom';
  className?: string;
}) {
  return (
    <span className={cn('group relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute left-1/2 z-[var(--z-dropdown)] -translate-x-1/2 rounded-sm bg-navy-800 px-2.5 py-1.5 font-ui text-xs leading-snug font-medium whitespace-nowrap text-fg-inverse shadow-md',
          'opacity-0 transition-[opacity,transform] duration-[var(--dur-fast)] group-focus-within:opacity-100 group-hover:opacity-100',
          side === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2',
        )}
      >
        {label}
      </span>
    </span>
  );
}
