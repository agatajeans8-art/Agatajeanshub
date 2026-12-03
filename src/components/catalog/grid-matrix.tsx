'use client';

import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';
import { compareSizes } from '@/lib/sku';

export interface MatrixVariant {
  id: string;
  color: string;
  size: string;
  available?: number;
  active?: boolean;
}

/** Matriz cor × tamanho com quantidades. Mostra o disponível e bloqueia acima dele (se limitByStock). */
export function GridMatrix({
  variants,
  value,
  onChange,
  limitByStock,
  showAvailable = true,
  compact,
}: {
  variants: MatrixVariant[];
  value: Record<string, number>;
  onChange: (next: Record<string, number>) => void;
  limitByStock?: boolean;
  showAvailable?: boolean;
  compact?: boolean;
}) {
  const colors = [...new Set(variants.map((v) => v.color))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const sizes = [...new Set(variants.map((v) => v.size))].sort(compareSizes);
  const find = (c: string, s: string) => variants.find((v) => v.color === c && v.size === s);
  const set = (id: string, q: number, max?: number) => {
    const qty = Math.max(0, Math.min(q, limitByStock && max !== undefined ? Math.max(0, max) : 9999));
    const next = { ...value };
    if (qty) next[id] = qty;
    else delete next[id];
    onChange(next);
  };
  const fillGrid = (color: string, n = 1) => {
    const next = { ...value };
    for (const s of sizes) {
      const v = find(color, s);
      if (!v || v.active === false) continue;
      const cur = next[v.id] ?? 0;
      const max = limitByStock ? (v.available ?? 0) : 9999;
      const q = Math.min(cur + n, max);
      if (q > 0) next[v.id] = q;
    }
    onChange(next);
  };
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-1">
        <thead>
          <tr>
            <th className="text-left type-caption text-fg-muted">Cor / lavagem</th>
            {sizes.map((s) => (
              <th key={s} className="min-w-16 text-center font-mono text-xs font-medium text-fg-muted">
                {s}
              </th>
            ))}
            <th className="text-right type-caption text-fg-muted">Peças</th>
          </tr>
        </thead>
        <tbody>
          {colors.map((c) => {
            const rowTotal = sizes.reduce((sum, s) => sum + (value[find(c, s)?.id ?? ''] ?? 0), 0);
            return (
              <tr key={c}>
                <td className="pr-2 align-middle">
                  <div className="flex flex-col gap-1">
                    <span className="font-ui text-sm font-semibold whitespace-nowrap">{c}</span>
                    <button
                      type="button"
                      onClick={() => fillGrid(c)}
                      className="w-fit cursor-pointer rounded-xs border-0 bg-transparent p-0 text-left font-ui text-2xs font-semibold text-navy-600 underline-offset-2 hover:underline"
                    >
                      + grade fechada
                    </button>
                  </div>
                </td>
                {sizes.map((s) => {
                  const v = find(c, s);
                  if (!v || v.active === false)
                    return (
                      <td key={s} className="text-center type-caption text-fg-disabled">
                        —
                      </td>
                    );
                  const q = value[v.id] ?? 0;
                  const avail = v.available ?? 0;
                  const out = limitByStock && avail <= 0;
                  return (
                    <td key={s} className="align-top">
                      <div
                        className={cn(
                          'flex flex-col items-center gap-1 rounded-md border p-1',
                          q > 0 ? 'border-navy-800 bg-navy-50' : 'border-line-subtle bg-card',
                          out && 'opacity-45',
                        )}
                      >
                        <div className="flex items-center gap-0.5">
                          {!compact && (
                            <button
                              type="button"
                              aria-label={`Menos ${c} ${s}`}
                              onClick={() => set(v.id, q - 1, avail)}
                              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent text-fg-muted hover:bg-neutral-100"
                            >
                              <Minus size={12} />
                            </button>
                          )}
                          <input
                            inputMode="numeric"
                            aria-label={`Quantidade ${c} ${s}`}
                            value={q || ''}
                            placeholder="0"
                            disabled={out}
                            onChange={(e) => set(v.id, Number(e.target.value.replace(/\D/g, '')) || 0, avail)}
                            className="w-8 border-0 bg-transparent p-0 text-center font-mono text-sm font-semibold text-fg outline-none placeholder:text-fg-disabled focus-visible:shadow-none"
                          />
                          {!compact && (
                            <button
                              type="button"
                              aria-label={`Mais ${c} ${s}`}
                              onClick={() => set(v.id, q + 1, avail)}
                              disabled={out}
                              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent text-fg-muted hover:bg-neutral-100 disabled:cursor-not-allowed"
                            >
                              <Plus size={12} />
                            </button>
                          )}
                        </div>
                        {showAvailable && (
                          <span
                            className={cn(
                              'font-ui text-2xs',
                              avail <= 0 ? 'text-negative' : avail <= 3 ? 'text-amber-700' : 'text-fg-subtle',
                            )}
                          >
                            {avail} disp.
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
                <td className="text-right font-mono text-sm font-semibold tnum">{rowTotal || ''}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
