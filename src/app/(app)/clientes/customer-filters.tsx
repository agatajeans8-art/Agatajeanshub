'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { NativeSelect, SearchInput } from '@/components/ui';
import { UFS } from '@/lib/doc';
import { ORIGIN_LABELS } from '@/lib/labels';
import { SEGMENT_LABELS, SEGMENT_ORDER } from '@/lib/rfm';

export function CustomerFilters({ sellers }: { sellers: { id: string; full_name: string }[] }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(sp.toString());
    if (v) p.set(k, v);
    else p.delete(k);
    router.replace(`${path}?${p}`);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        defaultValue={sp.get('q') ?? ''}
        placeholder="Nome, loja, WhatsApp, cidade"
        containerClassName="w-64"
        onChange={(e) => set('q', e.target.value)}
      />
      <NativeSelect
        size="sm"
        aria-label="Segmento"
        value={sp.get('segmento') ?? ''}
        onChange={(e) => set('segmento', e.target.value)}
        placeholder="Todos os segmentos"
        options={SEGMENT_ORDER.map((s) => ({ value: s, label: SEGMENT_LABELS[s] }))}
      />
      <NativeSelect
        size="sm"
        aria-label="Vendedora"
        value={sp.get('vendedora') ?? ''}
        onChange={(e) => set('vendedora', e.target.value)}
        placeholder="Todas as vendedoras"
        options={sellers.map((s) => ({ value: s.id, label: s.full_name }))}
      />
      <NativeSelect
        size="sm"
        aria-label="UF"
        value={sp.get('uf') ?? ''}
        onChange={(e) => set('uf', e.target.value)}
        placeholder="UF"
        options={UFS.map((u) => ({ value: u, label: u }))}
      />
      <NativeSelect
        size="sm"
        aria-label="Origem"
        value={sp.get('origem') ?? ''}
        onChange={(e) => set('origem', e.target.value)}
        placeholder="Todas as origens"
        options={Object.entries(ORIGIN_LABELS)
          .filter(([k]) => k !== 'recompra')
          .map(([value, label]) => ({ value, label }))}
      />
    </div>
  );
}
