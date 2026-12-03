import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'glass' | 'glass-dark' | 'success' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-fg-inverse hover:bg-brand-hover active:bg-brand-press border border-transparent',
  secondary: 'bg-card text-fg border border-line-strong hover:bg-neutral-50 active:bg-neutral-100',
  ghost: 'bg-transparent text-fg border border-transparent hover:bg-neutral-100 active:bg-neutral-150',
  glass: 'glass text-fg hover:[background:var(--glass-bg-hover)]',
  'glass-dark': 'glass-dark text-fg-inverse hover:[background:var(--glass-dark-bg-hover)]',
  success: 'bg-green-400 text-fg hover:bg-green-500 border border-transparent',
  danger: 'bg-red-500 text-fg-inverse hover:bg-red-600 border border-transparent',
};

const SIZE: Record<ButtonSize, string> = {
  sm: 'h-8 px-3.5 text-sm gap-1.5',
  md: 'h-10 px-4.5 text-md gap-2',
  lg: 'h-12 px-6 text-lg gap-2',
};
const ICON_SIZE: Record<ButtonSize, number> = { sm: 16, md: 18, lg: 20 };

export const buttonClasses = (
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  fullWidth?: boolean,
) =>
  cn(
    'inline-flex items-center justify-center rounded-pill font-ui font-semibold leading-none whitespace-nowrap select-none',
    'transition-[background,transform,box-shadow] duration-[var(--dur-fast)] ease-out active:scale-[0.98]',
    'disabled:opacity-45 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer',
    VARIANT[variant],
    SIZE[size],
    fullWidth && 'w-full',
  );

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeft?: LucideIcon;
  iconRight?: LucideIcon;
  fullWidth?: boolean;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    iconLeft: IL,
    iconRight: IR,
    fullWidth,
    loading,
    className,
    children,
    type = 'button',
    disabled,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonClasses(variant, size, fullWidth), className)}
      {...rest}
    >
      {loading ? (
        <Spinner size={ICON_SIZE[size]} />
      ) : IL ? (
        <IL size={ICON_SIZE[size]} strokeWidth={1.75} aria-hidden />
      ) : null}
      {children}
      {IR && <IR size={ICON_SIZE[size]} strokeWidth={1.75} aria-hidden />}
    </button>
  );
});

export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  iconLeft: IL,
  iconRight: IR,
  fullWidth,
  className,
  children,
  target,
}: {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconLeft?: LucideIcon;
  iconRight?: LucideIcon;
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
  target?: string;
}) {
  // rotas de API (downloads/PDF) e links externos usam <a>, não navegação do Next
  const external = /^https?:/.test(href) || href.startsWith('/api/');
  const cls = cn(buttonClasses(variant, size, fullWidth), 'no-underline hover:no-underline', className);
  const inner = (
    <>
      {IL && <IL size={ICON_SIZE[size]} strokeWidth={1.75} aria-hidden />}
      {children}
      {IR && <IR size={ICON_SIZE[size]} strokeWidth={1.75} aria-hidden />}
    </>
  );
  return external ? (
    <a
      href={href}
      target={target ?? (href.startsWith('/api/') ? '_self' : '_blank')}
      rel="noopener noreferrer"
      className={cls}
    >
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

export type IconButtonVariant = 'glass' | 'glass-dark' | 'solid' | 'dark' | 'ghost' | 'outline';
const IB_VARIANT: Record<IconButtonVariant, string> = {
  glass: 'glass text-fg hover:[background:var(--glass-bg-hover)]',
  'glass-dark': 'glass-dark text-fg-inverse hover:[background:var(--glass-dark-bg-hover)]',
  solid: 'bg-card text-fg shadow-xs border border-line-subtle hover:bg-neutral-50',
  dark: 'bg-brand text-fg-inverse border border-transparent hover:bg-brand-hover',
  ghost: 'bg-transparent text-fg border border-transparent hover:bg-neutral-100',
  outline: 'bg-transparent text-fg border border-line-strong hover:bg-neutral-50',
};
const IB_SIZE = { sm: 'size-8', md: 'size-10', lg: 'size-11' } as const;

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: LucideIcon;
  label: string;
  variant?: IconButtonVariant;
  size?: keyof typeof IB_SIZE;
  dot?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon: I, label, variant = 'glass', size = 'md', dot, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex flex-none items-center justify-center rounded-pill p-0 cursor-pointer',
        'transition-[background,transform] duration-[var(--dur-fast)] ease-out active:scale-[0.96]',
        'disabled:opacity-45 disabled:cursor-not-allowed',
        IB_VARIANT[variant],
        IB_SIZE[size],
        className,
      )}
      {...rest}
    >
      <I size={size === 'sm' ? 16 : 18} strokeWidth={1.75} aria-hidden />
      {dot && (
        <span className="absolute top-[20%] right-[22%] size-2 rounded-pill bg-red-500 [box-shadow:var(--shadow-ring-card)]" />
      )}
    </button>
  );
});

export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={cn('animate-spin', className)}
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <circle cx="12" cy="12" r="9" opacity={0.25} />
      <path d="M21 12a9 9 0 0 0-9-9" strokeLinecap="round" />
    </svg>
  );
}
