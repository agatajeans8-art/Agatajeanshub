'use client';

import { Printer, Search } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { Button, Card, EmptyState, SearchInput, SegmentedControl } from '@/components/ui';
import { GridMatrix } from '@/components/catalog/grid-matrix';
import { searchProducts } from '../actions';

type Product = Awaited<ReturnType<typeof searchProducts>>[number];

export function LabelsBuilder({ initialProductId }: { initialProductId?: string }) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [picked, setPicked] = useState<Product[]>([]);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [format, setFormat] = useState<'rolo' | 'a4'>('rolo');
  const [, start] = useTransition();

  function add(p: Product, fromStock = false) {
    setPicked((x) => (x.some((y) => y.id === p.id) ? x : [...x, p]));
    if (fromStock) {
      setQty((q) => {
        const n = { ...q };
        for (const v of p.product_variants) {
          const oh = (v.stock_balances as unknown as { on_hand: number } | null)?.on_hand ?? 0;
          if (v.active && oh > 0) n[v.id] = oh;
        }
        return n;
      });
    }
  }

  useEffect(() => {
    const t = setTimeout(() => start(async () => setResults(await searchProducts(term, 8))), 250);
    return () => clearTimeout(t);
  }, [term]);
  useEffect(() => {
    if (!initialProductId) return;
    start(async () => {
      const all = await searchProducts('', 300);
      const p = all.find((x) => x.id === initialProductId);
      if (p) add(p, true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialProductId]);

  const total = Object.values(qty).reduce((s, n) => s + n, 0);
  const href = `/api/etiquetas?formato=${format}&v=${Object.entries(qty)
    .filter(([, n]) => n > 0)
    .map(([id, n]) => `${id}:${n}`)
    .join(',')}`;

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card title="Buscar produto" className="lg:col-span-1">
        <SearchInput value={term} onChange={(e) => setTerm(e.target.value)} placeholder="REF ou nome" />
        <ul className="mt-3 flex flex-col gap-1">
          {results.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 hover:bg-neutral-50"
            >
              <span className="min-w-0 truncate text-sm">
                <span className="font-mono text-xs text-fg-muted">{p.ref}</span> {p.name}
              </span>
              <div className="flex flex-none gap-1">
                <Button size="sm" variant="ghost" onClick={() => add(p)}>
                  Adicionar
                </Button>
                <Button size="sm" variant="secondary" onClick={() => add(p, true)}>
                  Pelo estoque
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
        {picked.length === 0 ? (
          <Card>
            <EmptyState
              icon={Search}
              title="Escolha os produtos"
              description="Adicione as referências e informe quantas etiquetas imprimir por tamanho e cor."
            />
          </Card>
        ) : (
          picked.map((p) => (
            <Card key={p.id} title={`${p.ref} · ${p.name}`}>
              <GridMatrix
                variants={p.product_variants.map((v) => ({
                  id: v.id,
                  color: v.color,
                  size: v.size,
                  active: v.active,
                  available: (v.stock_balances as unknown as { on_hand: number } | null)?.on_hand ?? 0,
                }))}
                value={qty}
                onChange={setQty}
              />
            </Card>
          ))
        )}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <SegmentedControl
            value={format}
            onChange={setFormat}
            options={[
              { value: 'rolo', label: 'Rolo 50×30 mm' },
              { value: 'a4', label: 'Folha A4' },
            ]}
          />
          <Button iconLeft={Printer} disabled={!total} onClick={() => window.open(href, '_blank')}>
            Gerar {total} etiqueta{total === 1 ? '' : 's'}
          </Button>
        </div>
      </div>
    </div>
  );
}
