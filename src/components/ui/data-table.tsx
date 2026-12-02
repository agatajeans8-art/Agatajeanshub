'use client';

import { ChevronsUpDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Checkbox } from './forms';

export interface Column<T> {
  key: string;
  label: ReactNode;
  align?: 'left' | 'right' | 'center';
  width?: string;
  wrap?: boolean;
  sortable?: boolean;
  /** esconde a coluna abaixo de lg (mobile) */
  hideOnMobile?: boolean;
  render?: (row: T) => ReactNode;
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  rowKey = 'id',
  selectable,
  selected,
  onSelectChange,
  onRowClick,
  dense,
  emptyText = 'Nenhum registro encontrado.',
  className,
  minWidth = 560,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey?: string;
  selectable?: boolean;
  selected?: string[];
  onSelectChange?: (ids: string[]) => void;
  onRowClick?: (row: T) => void;
  dense?: boolean;
  emptyText?: ReactNode;
  className?: string;
  minWidth?: number;
}) {
  const [inner, setInner] = useState<string[]>([]);
  const sel = selected ?? inner;
  const setSel = (s: string[]) => {
    if (!selected) setInner(s);
    onSelectChange?.(s);
  };
  const ids = rows.map((r, i) => String(r[rowKey] ?? i));
  const all = ids.length > 0 && ids.every((id) => sel.includes(id));
  const some = !all && ids.some((id) => sel.includes(id));
  const th =
    'h-9 bg-neutral-50 px-3 font-ui text-xs font-medium whitespace-nowrap text-fg-muted border-y border-line-subtle';
  const py = dense ? 'py-2' : 'py-3';
  return (
    <div className={cn('w-full overflow-x-auto', className)}>
      <table className="w-full border-separate border-spacing-0" style={{ minWidth }}>
        <thead>
          <tr>
            {selectable && (
              <th className={cn(th, 'w-10 rounded-l-[var(--radius-table)] border-l')}>
                <Checkbox checked={all} indeterminate={some} onChange={() => setSel(all ? [] : ids)} />
              </th>
            )}
            {columns.map((c, i) => (
              <th
                key={c.key}
                style={{ width: c.width }}
                className={cn(
                  th,
                  c.align === 'right' ? 'text-right' : c.align === 'center' ? 'text-center' : 'text-left',
                  i === 0 && !selectable && 'rounded-l-[var(--radius-table)] border-l',
                  i === columns.length - 1 && 'rounded-r-[var(--radius-table)] border-r',
                  c.hideOnMobile && 'hidden lg:table-cell',
                )}
              >
                <span className="inline-flex items-center gap-1">
                  {c.label}
                  {c.sortable && <ChevronsUpDown size={12} />}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td
                colSpan={columns.length + (selectable ? 1 : 0)}
                className="px-3 py-8 text-center font-body text-sm text-fg-muted"
              >
                {emptyText}
              </td>
            </tr>
          )}
          {rows.map((r, ri) => {
            const id = ids[ri]!;
            const on = sel.includes(id);
            return (
              <tr
                key={id}
                onClick={onRowClick ? () => onRowClick(r) : undefined}
                className={cn(
                  'group',
                  onRowClick && 'cursor-pointer',
                  on ? 'bg-neutral-50' : 'hover:bg-neutral-25',
                )}
              >
                {selectable && (
                  <td
                    className={cn('border-b border-line-subtle px-3', py)}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Checkbox
                      checked={on}
                      onChange={() => setSel(on ? sel.filter((x) => x !== id) : [...sel, id])}
                    />
                  </td>
                )}
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={cn(
                      'border-b border-line-subtle px-3 font-body text-sm leading-snug text-fg transition-colors duration-[var(--dur-fast)]',
                      py,
                      c.align === 'right'
                        ? 'text-right tnum'
                        : c.align === 'center'
                          ? 'text-center'
                          : 'text-left',
                      c.wrap ? 'whitespace-normal' : 'whitespace-nowrap',
                      c.hideOnMobile && 'hidden lg:table-cell',
                    )}
                  >
                    {c.render ? c.render(r) : (r[c.key] as ReactNode)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
