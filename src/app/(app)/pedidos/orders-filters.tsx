'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { NativeSelect, SegmentedControl } from '@/components/ui';

export function OrdersFilters({
  sellers,
  showSeller,
}: {
  sellers: { id: string; full_name: string }[];
  showSeller: boolean;
}) {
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
      <SegmentedControl
        value={sp.get('canal') ?? 'whatsapp'}
        onChange={(v) => set('canal', v)}
        options={[
          { value: 'whatsapp', label: 'WhatsApp' },
          { value: 'pdv', label: 'PDV' },
          { value: 'todos', label: 'Todos' },
        ]}
      />
      {showSeller && (
        <NativeSelect
          size="sm"
          aria-label="Vendedora"
          value={sp.get('vendedora') ?? ''}
          onChange={(e) => set('vendedora', e.target.value)}
          placeholder="Todas as vendedoras"
          options={sellers.map((s) => ({ value: s.id, label: s.full_name }))}
        />
      )}
    </div>
  );
}
