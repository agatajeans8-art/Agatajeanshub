'use client';

import { Shirt } from 'lucide-react';
import { useEffect, useState, useTransition } from 'react';
import { Card, EmptyState, SearchInput } from '@/components/ui';
import { GridMatrix } from '@/components/catalog/grid-matrix';
import { searchProducts } from '@/app/(app)/produtos/actions';
import { formatBRL } from '@/lib/money';

type Product = Awaited<ReturnType<typeof searchProducts>>[number];

/** Só o disponível (físico − reservado), sem custo. */
export function StockLookup() {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [, start] = useTransition();
  useEffect(() => {
    const t = setTimeout(() => start(async () => setResults(await searchProducts(term, 10))), 250);
    return () => clearTimeout(t);
  }, [term]);
  return (
    <div className="flex flex-col gap-4">
      <SearchInput
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="REF ou nome do produto"
      />
      {!results.length && (
        <EmptyState icon={Shirt} title="Nenhum produto" description="Busque pela REF ou pelo nome." />
      )}
      {results.map((p) => (
        <Card
          key={p.id}
          title={`${p.ref} · ${p.name}`}
          subtitle={`${formatBRL(p.wholesale_price_cents)} / peça`}
        >
          <GridMatrix
            compact
            variants={p.product_variants.map((v) => ({
              id: v.id,
              color: v.color,
              size: v.size,
              active: v.active,
              available: (v.stock_balances as unknown as { available: number } | null)?.available ?? 0,
            }))}
            value={{}}
            onChange={() => {}}
            limitByStock
          />
        </Card>
      ))}
    </div>
  );
}
