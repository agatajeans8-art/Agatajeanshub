'use client';

import { CalendarRange, GitCompareArrows } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';
import { NativeSelect, Select, Spinner } from '@/components/ui';
import { COMPARE_LABELS, PERIOD_LABELS, type ComparePreset, type PeriodPreset } from '@/lib/dates';

export function PeriodPicker({
  preset,
  compare,
  range,
  cmp,
  filters,
}: {
  preset: PeriodPreset;
  compare: ComparePreset;
  range: { from: string; to: string };
  cmp: { from: string; to: string };
  filters?: {
    sellers?: { id: string; full_name: string }[];
    categories?: { id: string; name: string }[];
    collections?: { id: string; name: string }[];
    showChannel?: boolean;
  };
}) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const set = (patch: Record<string, string | null>) => {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    start(() => router.replace(`${path}?${p}`, { scroll: false }));
  };
  const dateInput =
    'h-8 rounded-pill border border-line-strong bg-card px-3 font-ui text-sm text-fg outline-none focus:border-line-focus';
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 type-caption text-fg-muted">
          <CalendarRange size={14} /> Período
        </span>
        <Select
          variant="pill"
          value={preset}
          onChange={(v) =>
            set({
              periodo: v,
              ...(v === 'custom' ? { de: range.from, ate: range.to } : { de: null, ate: null }),
            })
          }
          options={(Object.keys(PERIOD_LABELS) as PeriodPreset[]).map((k) => ({
            value: k,
            label: PERIOD_LABELS[k],
          }))}
        />
        {preset === 'custom' && (
          <>
            <input
              type="date"
              aria-label="De"
              className={dateInput}
              value={range.from}
              onChange={(e) => set({ de: e.target.value })}
            />
            <input
              type="date"
              aria-label="Até"
              className={dateInput}
              value={range.to}
              onChange={(e) => set({ ate: e.target.value })}
            />
          </>
        )}
        <span className="ml-1 inline-flex items-center gap-1.5 type-caption text-fg-muted">
          <GitCompareArrows size={14} /> Comparar com
        </span>
        <Select
          variant="pill"
          value={compare}
          onChange={(v) =>
            set({
              comparar: v,
              ...(v === 'custom' ? { cde: cmp.from, cate: cmp.to } : { cde: null, cate: null }),
            })
          }
          options={(Object.keys(COMPARE_LABELS) as ComparePreset[]).map((k) => ({
            value: k,
            label: COMPARE_LABELS[k],
          }))}
        />
        {compare === 'custom' && (
          <>
            <input
              type="date"
              aria-label="Comparar de"
              className={dateInput}
              value={cmp.from}
              onChange={(e) => set({ cde: e.target.value })}
            />
            <input
              type="date"
              aria-label="Comparar até"
              className={dateInput}
              value={cmp.to}
              onChange={(e) => set({ cate: e.target.value })}
            />
          </>
        )}
        {pending && <Spinner className="text-fg-muted" />}
      </div>
      {filters && (
        <div className="flex flex-wrap items-center gap-2">
          {filters.showChannel !== false && (
            <NativeSelect
              size="sm"
              aria-label="Canal"
              value={sp.get('canal') ?? ''}
              onChange={(e) => set({ canal: e.target.value })}
              placeholder="Todos os canais"
              options={[
                { value: 'whatsapp', label: 'WhatsApp' },
                { value: 'pdv', label: 'Loja (PDV)' },
              ]}
            />
          )}
          {filters.sellers && (
            <NativeSelect
              size="sm"
              aria-label="Vendedora"
              value={sp.get('vendedora') ?? ''}
              onChange={(e) => set({ vendedora: e.target.value })}
              placeholder="Todas as vendedoras"
              options={filters.sellers.map((s) => ({ value: s.id, label: s.full_name }))}
            />
          )}
          {filters.categories && (
            <NativeSelect
              size="sm"
              aria-label="Categoria"
              value={sp.get('categoria') ?? ''}
              onChange={(e) => set({ categoria: e.target.value })}
              placeholder="Todas as categorias"
              options={filters.categories.map((s) => ({ value: s.id, label: s.name }))}
            />
          )}
          {filters.collections && (
            <NativeSelect
              size="sm"
              aria-label="Coleção"
              value={sp.get('colecao') ?? ''}
              onChange={(e) => set({ colecao: e.target.value })}
              placeholder="Todas as coleções"
              options={filters.collections.map((s) => ({ value: s.id, label: s.name }))}
            />
          )}
        </div>
      )}
    </div>
  );
}
