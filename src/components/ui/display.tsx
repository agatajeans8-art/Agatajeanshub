import type { LucideIcon } from 'lucide-react';
import { TrendingDown, TrendingUp, X } from 'lucide-react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

// ---------------- Card ----------------
export type CardVariant = 'default' | 'sunken' | 'outline' | 'inverse' | 'frost' | 'glass';
const CARD: Record<CardVariant, string> = {
  default: 'bg-card border border-line-subtle shadow-xs text-fg rounded-card',
  sunken: 'bg-sunken border border-transparent text-fg rounded-card',
  outline: 'bg-transparent border border-line text-fg rounded-card',
  inverse: 'hero-surface rounded-card',
  frost:
    '[background:var(--gradient-frost)] border border-neutral-0/70 [box-shadow:var(--shadow-inset-frost)] text-fg rounded-2xl',
  glass: 'glass text-fg rounded-card',
};

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  variant?: CardVariant;
  padded?: boolean;
  bodyClassName?: string;
}

export function Card({
  title,
  subtitle,
  action,
  variant = 'default',
  padded = true,
  className,
  bodyClassName,
  children,
  ...rest
}: CardProps) {
  return (
    <section
      className={cn('flex min-w-0 flex-col gap-4', padded && 'p-5', CARD[variant], className)}
      {...rest}
    >
      {(title || action) && (
        <header
          className={cn('flex min-h-8 flex-wrap items-center justify-between gap-3', !padded && 'px-5 pt-5')}
        >
          <div className="min-w-0">
            {title && <h3 className="type-card-title truncate">{title}</h3>}
            {subtitle && (
              <div
                className={cn(
                  'type-caption mt-0.5',
                  variant === 'inverse' ? 'text-fg-inverse-muted' : 'text-fg-muted',
                )}
              >
                {subtitle}
              </div>
            )}
          </div>
          {action && <div className="flex flex-none items-center gap-2">{action}</div>}
        </header>
      )}
      {children !== undefined && <div className={cn('min-w-0', bodyClassName)}>{children}</div>}
    </section>
  );
}

// ---------------- Badge ----------------
export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'brand';
const TONE_SOFT: Record<Tone, string> = {
  success: 'bg-[var(--status-success-bg)] text-[var(--status-success-fg)]',
  warning: 'bg-[var(--status-warning-bg)] text-[var(--status-warning-fg)]',
  danger: 'bg-[var(--status-danger-bg)] text-[var(--status-danger-fg)]',
  info: 'bg-[var(--status-info-bg)] text-[var(--status-info-fg)]',
  neutral: 'bg-[var(--status-neutral-bg)] text-[var(--status-neutral-fg)]',
  brand: 'bg-[var(--status-brand-bg)] text-[var(--status-brand-fg)]',
};
const TONE_SOLID: Record<Tone, string> = {
  success: 'bg-green-400 text-fg',
  warning: 'bg-amber-500 text-fg',
  danger: 'bg-red-500 text-fg-inverse',
  info: 'bg-sky-600 text-fg-inverse',
  neutral: 'bg-neutral-600 text-fg-inverse',
  brand: 'bg-brand text-fg-inverse',
};

export function Badge({
  tone = 'success',
  variant = 'soft',
  dot = true,
  icon: I,
  size = 'md',
  className,
  children,
}: {
  tone?: Tone;
  variant?: 'soft' | 'solid' | 'outline';
  dot?: boolean;
  icon?: LucideIcon;
  size?: 'sm' | 'md';
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex flex-none items-center gap-1.5 rounded-xs font-ui font-semibold leading-none whitespace-nowrap border',
        size === 'sm' ? 'h-5 px-1.5 text-2xs' : 'h-6 px-2 text-xs',
        variant === 'solid'
          ? cn(TONE_SOLID[tone], 'border-transparent')
          : variant === 'outline'
            ? cn(TONE_SOFT[tone], 'bg-transparent border-current')
            : cn(TONE_SOFT[tone], 'border-transparent'),
        className,
      )}
    >
      {I ? (
        <I size={12} strokeWidth={2.25} aria-hidden />
      ) : dot ? (
        <span className="size-1.5 rounded-pill bg-current" />
      ) : null}
      {children}
    </span>
  );
}

/** Badge de variação (+12,4% / -3,1%) */
export function DeltaBadge({
  value,
  label,
  invert,
  size = 'sm',
  solidOnDark,
}: {
  value: number | null;
  label: string;
  invert?: boolean;
  size?: 'sm' | 'md';
  solidOnDark?: boolean;
}) {
  if (value === null || !Number.isFinite(value))
    return (
      <Badge tone="neutral" dot={false} size={size}>
        {label}
      </Badge>
    );
  const good = invert ? value <= 0 : value >= 0;
  return (
    <Badge
      tone={good ? 'success' : 'danger'}
      variant={solidOnDark && good ? 'solid' : 'soft'}
      dot={false}
      icon={value >= 0 ? TrendingUp : TrendingDown}
      size={size}
    >
      {label}
    </Badge>
  );
}

// ---------------- Tag ----------------
export function Tag({
  children,
  icon: I,
  selected,
  onClick,
  onRemove,
  className,
}: {
  children: ReactNode;
  icon?: LucideIcon;
  selected?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  className?: string;
}) {
  const Comp = onClick ? 'button' : 'span';
  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-sm font-ui text-xs font-medium leading-none whitespace-nowrap',
        'transition-colors duration-[var(--dur-fast)] ease-out',
        onRemove ? 'pl-2.5 pr-1.5' : 'px-2.5',
        selected ? 'bg-brand text-fg-inverse' : 'bg-neutral-100 text-fg',
        onClick && !selected && 'hover:bg-neutral-150 cursor-pointer',
        className,
      )}
    >
      {I && <I size={14} strokeWidth={1.75} aria-hidden />}
      {children}
      {onRemove && (
        <span
          role="button"
          tabIndex={0}
          aria-label="Remover"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="inline-flex rounded-xs p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
        >
          <X size={12} strokeWidth={2.25} />
        </span>
      )}
    </Comp>
  );
}

// ---------------- Avatar ----------------
export function Avatar({
  src,
  name = '',
  size = 32,
  status,
  ring,
  className,
}: {
  src?: string | null;
  name?: string;
  size?: number;
  status?: 'online' | 'away' | 'offline';
  ring?: boolean;
  className?: string;
}) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase();
  const sc = status === 'online' ? 'bg-green-500' : status === 'away' ? 'bg-amber-500' : 'bg-neutral-300';
  return (
    <span
      title={name}
      className={cn('relative inline-flex flex-none', className)}
      style={{ width: size, height: size }}
    >
      <span
        className={cn(
          'flex size-full items-center justify-center overflow-hidden rounded-pill bg-navy-100 font-ui font-semibold text-navy-800',
          ring && '[box-shadow:var(--shadow-ring-card)]',
        )}
        style={{ fontSize: Math.round(size * 0.38) }}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={name} className="size-full object-cover" />
        ) : (
          initials
        )}
      </span>
      {status && (
        <span
          className={cn('absolute right-0 bottom-0 rounded-pill [box-shadow:var(--shadow-ring-card)]', sc)}
          style={{ width: Math.max(8, size * 0.28), height: Math.max(8, size * 0.28) }}
        />
      )}
    </span>
  );
}

// ---------------- Kbd ----------------
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-xs border border-line bg-neutral-0 px-1.5 font-mono text-2xs font-medium text-fg-muted',
        className,
      )}
    >
      {children}
    </kbd>
  );
}

// ---------------- HeroCard ----------------
export function HeroCard({
  label,
  value,
  prefix = 'R$',
  suffix,
  caption,
  delta,
  actions,
  topRight,
  tone = 'dark',
  className,
  children,
}: {
  label: ReactNode;
  value: ReactNode;
  prefix?: string;
  suffix?: ReactNode;
  caption?: ReactNode;
  delta?: ReactNode;
  actions?: ReactNode;
  topRight?: ReactNode;
  tone?: 'dark' | 'light';
  className?: string;
  children?: ReactNode;
}) {
  const dark = tone === 'dark';
  return (
    <div
      className={cn(
        'relative flex min-h-42 flex-col justify-between gap-4 overflow-hidden rounded-xl p-5',
        dark
          ? 'hero-surface'
          : '[background:var(--gradient-frost)] border border-neutral-0 [box-shadow:var(--shadow-inset-frost)] text-fg',
        className,
      )}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <span className="font-ui text-[length:var(--text-md)] font-medium leading-tight">{label}</span>
          {topRight}
        </div>
        <div className="mt-2.5 flex items-start gap-1.5">
          <span className="font-display text-4xl font-medium leading-none tracking-tight whitespace-nowrap sm:text-5xl">
            {prefix && <span className="mr-1 text-2xl">{prefix}</span>}
            {value}
          </span>
          {suffix && (
            <span
              className={cn(
                'mt-1 font-ui text-sm font-medium',
                dark ? 'text-fg-inverse-muted' : 'text-fg-muted',
              )}
            >
              {suffix}
            </span>
          )}
        </div>
        {(caption || delta) && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {delta}
            {caption && (
              <span className={cn('type-caption', dark ? 'text-fg-inverse-muted' : 'text-fg-muted')}>
                {caption}
              </span>
            )}
          </div>
        )}
      </div>
      {children}
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

// ---------------- StatCard ----------------
export function StatCard({
  label,
  value,
  prefix,
  suffix,
  delta,
  icon: I,
  caption,
  variant = 'tile',
  onClick,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  prefix?: string;
  suffix?: ReactNode;
  delta?: ReactNode;
  icon?: LucideIcon;
  caption?: ReactNode;
  variant?: 'tile' | 'card';
  onClick?: () => void;
  className?: string;
}) {
  const card = variant === 'card';
  return (
    <div
      onClick={onClick}
      className={cn(
        'flex min-w-0 flex-col gap-2.5 bg-card',
        card ? 'rounded-card border border-line-subtle p-5 shadow-xs' : 'rounded-md border border-line p-3.5',
        onClick && 'cursor-pointer hover:bg-neutral-25',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        {I && (
          <span className="inline-flex size-7 flex-none items-center justify-center rounded-pill border border-line bg-neutral-50 text-navy-800">
            <I size={15} strokeWidth={1.75} aria-hidden />
          </span>
        )}
        <span className="min-w-0 truncate font-ui text-sm font-medium leading-tight text-fg-muted">
          {label}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            'font-display font-medium leading-none tracking-tight whitespace-nowrap text-fg tnum',
            card ? 'text-3xl' : 'text-2xl',
          )}
        >
          {prefix && <span className="mr-0.5 text-[0.62em]">{prefix}</span>}
          {value}
          {suffix && <span className="ml-0.5 text-[0.62em] text-fg-muted">{suffix}</span>}
        </span>
        {delta}
      </div>
      {caption && <span className="type-caption text-fg-muted">{caption}</span>}
    </div>
  );
}

// ---------------- ProgressBar / DotMeter ----------------
export function ProgressBar({
  value,
  max = 100,
  variant = 'brand',
  height = 8,
  label,
  valueLabel,
  className,
  inverse,
}: {
  value: number;
  max?: number;
  variant?: 'brand' | 'success' | 'warning' | 'danger' | 'neutral' | 'split';
  height?: number;
  label?: ReactNode;
  valueLabel?: ReactNode;
  className?: string;
  inverse?: boolean;
}) {
  const pct = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0));
  const head = (label || valueLabel !== undefined) && (
    <div className="mb-2 flex items-baseline justify-between gap-2">
      <span className={cn('type-caption', inverse ? 'text-fg-inverse-muted' : 'text-fg-muted')}>{label}</span>
      <span
        className={cn('font-ui text-sm font-semibold leading-none', inverse ? 'text-fg-inverse' : 'text-fg')}
      >
        {valueLabel !== undefined ? valueLabel : `${Math.round(pct)}%`}
      </span>
    </div>
  );
  if (variant === 'split') {
    return (
      <div className={className}>
        {head}
        <div className="flex gap-1" style={{ height }}>
          <div
            className="rounded-xs bg-brand transition-[width] duration-[var(--dur-slow)]"
            style={{ width: `${pct}%` }}
          />
          <div className="flex-1 rounded-xs bg-neutral-200" />
        </div>
      </div>
    );
  }
  const fill =
    variant === 'success'
      ? 'bg-green-400'
      : variant === 'warning'
        ? 'bg-amber-500'
        : variant === 'danger'
          ? 'bg-red-500'
          : variant === 'neutral'
            ? 'bg-neutral-400'
            : inverse
              ? 'bg-neutral-0'
              : 'bg-brand';
  return (
    <div className={className}>
      {head}
      <div
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemax={max}
        className={cn(
          'overflow-hidden rounded-pill',
          inverse ? 'bg-[var(--inverse-track)]' : 'bg-neutral-100',
        )}
        style={{ height }}
      >
        <div
          className={cn('h-full rounded-pill transition-[width] duration-[var(--dur-slow)] ease-out', fill)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function DotMeter({
  value,
  total = 10,
  tone = 'brand',
  size = 20,
  className,
}: {
  value: number;
  total?: number;
  tone?: 'brand' | 'success';
  size?: number;
  className?: string;
}) {
  const ok = tone === 'success';
  return (
    <div
      role="meter"
      aria-valuenow={value}
      aria-valuemax={total}
      className={cn('flex', className)}
      style={{ gap: Math.round(size * 0.2) }}
    >
      {Array.from({ length: total }).map((_, i) => {
        const on = i < Math.round(value);
        return (
          <span
            key={i}
            className={cn(
              'inline-flex flex-none items-center justify-center rounded-pill border-2 bg-neutral-0',
              on ? (ok ? 'border-green-700' : 'border-navy-800') : 'border-neutral-200',
            )}
            style={{ width: size, height: size }}
          >
            <span
              className={cn(
                'size-[62%] rounded-pill',
                on
                  ? ok
                    ? 'bg-green-400'
                    : 'bg-navy-800'
                  : 'bg-neutral-0 [box-shadow:inset_0_0_0_1px_var(--neutral-200)]',
              )}
            />
          </span>
        );
      })}
    </div>
  );
}

// ---------------- utilitários de layout ----------------
export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="type-h2">{title}</h1>
        {subtitle && <p className="mt-1 type-caption text-fg-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="font-ui text-[length:var(--text-lg)] font-semibold leading-tight">{children}</h2>
      {right}
    </div>
  );
}

export function EmptyState({
  icon: I,
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
      {I && (
        <span className="inline-flex size-11 items-center justify-center rounded-pill bg-neutral-100 text-navy-800">
          <I size={20} strokeWidth={1.75} />
        </span>
      )}
      <div className="font-ui text-md font-semibold">{title}</div>
      {description && <p className="max-w-sm type-caption text-fg-muted">{description}</p>}
      {action}
    </div>
  );
}

export function Money({
  cents,
  className,
  small = true,
}: {
  cents: number | null | undefined;
  className?: string;
  small?: boolean;
}) {
  const v = Number(cents ?? 0) / 100;
  const s = v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <span className={cn('tnum whitespace-nowrap', className)}>
      <span className={small ? 'mr-0.5 text-[0.62em]' : 'mr-1'}>R$</span>
      {s}
    </span>
  );
}

// ---------------- Skeleton (carregamento) ----------------
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn('block animate-pulse rounded-sm bg-neutral-150', className)} />;
}

export function CardSkeleton({
  lines = 3,
  className,
  tall,
}: {
  lines?: number;
  className?: string;
  tall?: boolean;
}) {
  return (
    <div
      aria-busy="true"
      aria-label="Carregando"
      className={cn(
        'flex flex-col gap-3 rounded-card border border-line-subtle bg-card p-5 shadow-xs',
        tall && 'min-h-64',
        className,
      )}
    >
      <Skeleton className="h-4 w-1/3" />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn('h-3', i % 2 ? 'w-2/3' : 'w-5/6')} />
      ))}
      {tall && <Skeleton className="mt-auto h-32 w-full" />}
    </div>
  );
}

export function PageSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: cards }).map((_, i) => (
          <CardSkeleton key={i} lines={i % 2 ? 4 : 3} tall={i < 2} />
        ))}
      </div>
    </div>
  );
}
