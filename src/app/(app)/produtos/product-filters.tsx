'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTransition } from 'react';
import { NativeSelect, SearchInput } from '@/components/ui';

export function ProductFilters({ categories }: { categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const [, start] = useTransition();
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(sp.toString());
    if (v) p.set(k, v);
    else p.delete(k);
    start(() => router.replace(`${path}?${p.toString()}`));
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        defaultValue={sp.get('q') ?? ''}
        placeholder="Buscar por REF ou nome"
        containerClassName="w-64"
        onChange={(e) => set('q', e.target.value)}
      />
      <NativeSelect
        size="sm"
        aria-label="Categoria"
        value={sp.get('cat') ?? ''}
        onChange={(e) => set('cat', e.target.value)}
        placeholder="Todas as categorias"
        options={categories.map((c) => ({ value: c.id, label: c.name }))}
      />
      <NativeSelect
        size="sm"
        aria-label="Situação"
        value={sp.get('status') ?? ''}
        onChange={(e) => set('status', e.target.value)}
        options={[
          { value: '', label: 'Ativos' },
          { value: 'inativos', label: 'Inativos' },
          { value: 'todos', label: 'Todos' },
        ]}
      />
    </div>
  );
}
