'use client';

import type { LucideIcon } from 'lucide-react';
import { Check, ChevronDown, Minus, Search } from 'lucide-react';
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '@/lib/cn';
import { Kbd } from './display';

const fieldBox = (error?: boolean, disabled?: boolean) =>
  cn(
    'flex items-center gap-2 rounded-control border px-3 text-fg-muted transition-[border-color,box-shadow] duration-[var(--dur-fast)] ease-out',
    disabled ? 'bg-sunken' : 'bg-card',
    error
      ? 'border-red-500 focus-within:[box-shadow:var(--shadow-focus-danger)]'
      : 'border-line-strong focus-within:border-line-focus focus-within:[box-shadow:var(--shadow-focus)]',
  );

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
}: {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="type-label text-fg">
          {label}
        </label>
      )}
      {children}
      {(error || hint) && (
        <span className={cn('type-caption', error ? 'text-negative' : 'text-fg-muted')}>{error || hint}</span>
      )}
    </div>
  );
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  iconLeft?: LucideIcon;
  suffix?: ReactNode;
  prefix?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    iconLeft: I,
    suffix,
    prefix,
    size = 'md',
    id,
    className,
    containerClassName,
    disabled,
    ...rest
  },
  ref,
) {
  const auto = useId();
  const iid = id ?? auto;
  const h = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10';
  return (
    <Field label={label} hint={hint} error={error} htmlFor={iid} className={containerClassName}>
      <span className={cn(fieldBox(!!error, disabled), h)}>
        {I && <I size={18} strokeWidth={1.75} aria-hidden />}
        {prefix && <span className="type-caption flex-none text-fg-muted">{prefix}</span>}
        <input
          ref={ref}
          id={iid}
          disabled={disabled}
          aria-invalid={!!error || undefined}
          className={cn(
            'h-full min-w-0 flex-1 border-0 bg-transparent p-0 font-body text-md text-fg outline-none placeholder:text-fg-subtle focus-visible:shadow-none',
            className,
          )}
          {...rest}
        />
        {suffix && <span className="type-caption flex-none text-fg-muted">{suffix}</span>}
      </span>
    </Field>
  );
});

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: ReactNode; hint?: ReactNode; error?: ReactNode }
>(function Textarea({ label, hint, error, id, className, ...rest }, ref) {
  const auto = useId();
  const iid = id ?? auto;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={iid}>
      <textarea
        ref={ref}
        id={iid}
        className={cn(
          'min-h-20 rounded-control border border-line-strong bg-card px-3 py-2.5 font-body text-md text-fg outline-none placeholder:text-fg-subtle',
          'focus:border-line-focus focus:[box-shadow:var(--shadow-focus)]',
          error && 'border-red-500',
          className,
        )}
        {...rest}
      />
    </Field>
  );
});

export const SearchInput = forwardRef<
  HTMLInputElement,
  Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
    shortcut?: string[];
    size?: 'sm' | 'md';
    containerClassName?: string;
  }
>(function SearchInput(
  { placeholder = 'Buscar…', shortcut, size = 'md', className, containerClassName, ...rest },
  ref,
) {
  return (
    <label
      className={cn(
        'flex min-w-0 items-center gap-2 rounded-control border border-line bg-card pr-2 pl-3 text-fg-muted',
        'transition-[border-color,box-shadow] duration-[var(--dur-fast)] focus-within:border-line-focus focus-within:[box-shadow:var(--shadow-focus)]',
        size === 'sm' ? 'h-8.5' : 'h-10',
        containerClassName,
      )}
    >
      <Search size={16} strokeWidth={1.75} aria-hidden />
      <input
        ref={ref}
        type="search"
        placeholder={placeholder}
        className={cn(
          'min-w-0 flex-1 border-0 bg-transparent p-0 font-ui text-sm text-fg outline-none placeholder:text-fg-subtle focus-visible:shadow-none',
          className,
        )}
        {...rest}
      />
      {shortcut && shortcut.length > 0 && (
        <span className="hidden gap-0.5 sm:flex">
          {shortcut.map((k) => (
            <Kbd key={k}>{k}</Kbd>
          ))}
        </span>
      )}
    </label>
  );
});

/** Select nativo estilizado (melhor no celular e em formulários). */
export const NativeSelect = forwardRef<
  HTMLSelectElement,
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> & {
    label?: ReactNode;
    hint?: ReactNode;
    error?: ReactNode;
    options: { value: string; label: string }[];
    placeholder?: string;
    size?: 'sm' | 'md';
  }
>(function NativeSelect(
  { label, hint, error, options, placeholder, id, className, size = 'md', ...rest },
  ref,
) {
  const auto = useId();
  const iid = id ?? auto;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={iid}>
      <span className={cn(fieldBox(!!error, rest.disabled), 'relative pr-0', size === 'sm' ? 'h-8' : 'h-10')}>
        <select
          ref={ref}
          id={iid}
          className={cn(
            'h-full w-full min-w-0 cursor-pointer appearance-none border-0 bg-transparent pr-8 font-body text-md text-fg outline-none focus-visible:shadow-none',
            size === 'sm' && 'text-sm',
            className,
          )}
          {...rest}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-3 text-fg-muted" aria-hidden />
      </span>
    </Field>
  );
});

export interface SelectOption {
  value: string;
  label: string;
}

/** Select com menu suspenso em liquid glass (variante pill para filtros "Este mês ⌄"). */
export function Select({
  options,
  value,
  onChange,
  label,
  variant = 'field',
  placeholder = 'Selecione',
  disabled,
  align = 'left',
  className,
}: {
  options: SelectOption[];
  value: string;
  onChange: (v: string) => void;
  label?: ReactNode;
  variant?: 'field' | 'pill';
  placeholder?: string;
  disabled?: boolean;
  align?: 'left' | 'right';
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
  const pill = variant === 'pill';
  const sel = options.find((o) => o.value === value);
  return (
    <div ref={ref} className={cn('relative flex min-w-0 flex-col gap-1.5', pill && 'inline-flex', className)}>
      {label && <span className="type-label text-fg">{label}</span>}
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn(
          'flex w-full cursor-pointer items-center gap-2 text-left whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-45',
          pill
            ? 'glass h-8 rounded-pill pr-2.5 pl-3.5 font-ui text-sm font-medium'
            : cn(
                'h-10 rounded-control border bg-card px-3 font-body text-md',
                open ? 'border-line-focus [box-shadow:var(--shadow-focus)]' : 'border-line-strong',
              ),
          sel ? 'text-fg' : 'text-fg-subtle',
        )}
      >
        <span className="min-w-0 flex-1 truncate">{sel ? sel.label : placeholder}</span>
        <ChevronDown
          size={pill ? 14 : 16}
          className={cn(
            'text-fg-muted transition-transform duration-[var(--dur-base)]',
            open && 'rotate-180',
          )}
          aria-hidden
        />
      </button>
      {open && (
        <div
          role="listbox"
          className={cn(
            'glass-panel absolute top-full z-[var(--z-dropdown)] mt-1.5 flex max-h-80 min-w-full flex-col gap-0.5 overflow-auto rounded-lg p-1.5 animate-enter',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {options.map((o) => {
            const on = o.value === value;
            return (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={on}
                onClick={() => {
                  setOpen(false);
                  onChange(o.value);
                }}
                className={cn(
                  'flex h-8.5 cursor-pointer items-center gap-2.5 rounded-sm px-2.5 text-left font-ui text-sm whitespace-nowrap text-fg hover:bg-[var(--glass-item-hover)]',
                  on ? 'font-semibold' : 'font-medium',
                )}
              >
                <span className="flex-1">{o.label}</span>
                <Check
                  size={14}
                  strokeWidth={2.25}
                  className={on ? 'opacity-100' : 'opacity-0'}
                  aria-hidden
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Checkbox({
  checked,
  indeterminate,
  onChange,
  label,
  disabled,
  className,
  name,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange?: (v: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  className?: string;
  name?: string;
}) {
  const active = checked || indeterminate;
  return (
    <label
      className={cn(
        'relative inline-flex items-center gap-2 font-ui text-md font-medium text-fg',
        disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer',
        className,
      )}
    >
      <input
        type="checkbox"
        name={name}
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      <span
        aria-hidden
        className={cn(
          'inline-flex size-4.5 flex-none items-center justify-center rounded-xs border-[length:var(--border-control)] text-fg-inverse transition-colors duration-[var(--dur-fast)]',
          'peer-focus-visible:[box-shadow:var(--shadow-focus)]',
          active ? 'border-navy-800 bg-navy-800' : 'border-neutral-300 bg-neutral-0',
        )}
      >
        {indeterminate ? (
          <Minus size={12} strokeWidth={3} />
        ) : checked ? (
          <Check size={12} strokeWidth={3} />
        ) : null}
      </span>
      {label}
    </label>
  );
}

export function Radio({
  checked,
  onChange,
  label,
  description,
  disabled,
  name,
  value,
}: {
  checked: boolean;
  onChange?: (v: string) => void;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  name?: string;
  value: string;
}) {
  return (
    <label
      className={cn(
        'relative inline-flex gap-2.5',
        description ? 'items-start' : 'items-center',
        disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer',
      )}
    >
      <input
        type="radio"
        className="peer sr-only"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onChange?.(value)}
      />
      <span
        aria-hidden
        className={cn(
          'inline-flex size-4.5 flex-none items-center justify-center rounded-pill border-[length:var(--border-control)] transition-colors peer-focus-visible:[box-shadow:var(--shadow-focus)]',
          description && 'mt-px',
          checked ? 'border-navy-800 bg-navy-800' : 'border-neutral-300 bg-neutral-0',
        )}
      >
        {checked && <span className="size-1.5 rounded-pill bg-neutral-0" />}
      </span>
      {(label || description) && (
        <span className="flex flex-col gap-0.5">
          {label && <span className="font-ui text-md font-medium leading-tight text-fg">{label}</span>}
          {description && <span className="type-caption text-fg-muted">{description}</span>}
        </span>
      )}
    </label>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled,
  size = 'md',
  name,
}: {
  checked: boolean;
  onChange?: (v: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  size?: 'sm' | 'md';
  name?: string;
}) {
  const w = size === 'sm' ? 30 : 38;
  const h = size === 'sm' ? 18 : 22;
  const k = h - 4;
  return (
    <label
      className={cn(
        'relative inline-flex items-center gap-2.5 font-ui text-md font-medium text-fg',
        disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer',
      )}
    >
      <input
        type="checkbox"
        role="switch"
        name={name}
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      <span
        aria-hidden
        className={cn(
          'relative flex-none rounded-pill transition-colors duration-[var(--dur-base)] peer-focus-visible:[box-shadow:var(--shadow-focus)]',
          checked ? 'bg-navy-800' : 'bg-neutral-200',
        )}
        style={{ width: w, height: h }}
      >
        <span
          className="absolute top-0.5 left-0.5 rounded-pill bg-neutral-0 shadow-sm transition-transform duration-[var(--dur-base)] ease-spring"
          style={{ width: k, height: k, transform: checked ? `translateX(${w - h}px)` : 'none' }}
        />
      </span>
      {label}
    </label>
  );
}
