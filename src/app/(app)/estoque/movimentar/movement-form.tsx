'use client';

import { ArrowDownToLine, ArrowUpFromLine, Check, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState, useTransition } from 'react';
import {
  Badge,
  Button,
  Card,
  DataTable,
  Input,
  NativeSelect,
  SearchInput,
  SegmentedControl,
  useToast,
} from '@/components/ui';
import { GridMatrix } from '@/components/catalog/grid-matrix';
import { Scanner } from '@/components/catalog/scanner';
import { MANAGER_ONLY, MANUAL_ENTRY, MANUAL_EXIT, MOVEMENT_LABELS, type MovementType } from '@/lib/stock';
import { findVariantByCode, searchProducts } from '../../produtos/actions';
import { registerMovements } from '../actions';

type Product = Awaited<ReturnType<typeof searchProducts>>[number];
interface Line {
  variant_id: string;
  label: string;
  sku: string;
  qty: number;
}

export function MovementForm({ canAdjust }: { canAdjust: boolean; canCost: boolean }) {
  const toast = useToast();
  const [dir, setDir] = useState<'entrada' | 'saida'>('entrada');
  const types = (dir === 'entrada' ? MANUAL_ENTRY : MANUAL_EXIT).filter(
    (t) => canAdjust || !MANAGER_ONLY.includes(t),
  );
  const [type, setType] = useState<MovementType>('entrada_compra');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [lines, setLines] = useState<Record<string, Line>>({});
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (term.length < 2) return;
    const t = setTimeout(() => start(async () => setResults(await searchProducts(term, 8))), 250);
    return () => clearTimeout(t);
  }, [term]);

  const onScan = async (code: string) => {
    const v = await findVariantByCode(code);
    if (!v) {
      toast.error('Código não encontrado', code);
      return;
    }
    const p = v.products as unknown as { ref: string; name: string };
    setLines((l) => {
      const cur = l[v.id];
      return {
        ...l,
        [v.id]: {
          variant_id: v.id,
          sku: v.sku,
          label: `${p.ref} ${p.name} · ${v.color} ${v.size}`,
          qty: (cur?.qty ?? 0) + 1,
        },
      };
    });
  };

  const gridValue = useMemo(
    () => Object.fromEntries(Object.values(lines).map((l) => [l.variant_id, l.qty])),
    [lines],
  );
  const onGrid = (next: Record<string, number>) => {
    if (!product) return;
    setLines((l) => {
      const out = { ...l };
      for (const v of product.product_variants) {
        const q = next[v.id] ?? 0;
        if (q > 0)
          out[v.id] = {
            variant_id: v.id,
            sku: v.sku,
            label: `${product.ref} ${product.name} · ${v.color} ${v.size}`,
            qty: q,
          };
        else delete out[v.id];
      }
      return out;
    });
  };
  const list = Object.values(lines);
  const total = list.reduce((s, l) => s + l.qty, 0);

  const submit = () =>
    start(async () => {
      const r = await registerMovements(
        type,
        list.map((l) => ({ variant_id: l.variant_id, qty: l.qty })),
        reference,
        note,
      );
      if (!r.ok) {
        toast.error('Não foi possível lançar', r.error);
        return;
      }
      toast.success('Estoque atualizado', `${total} peças · ${MOVEMENT_LABELS[type]}`);
      setLines({});
      setReference('');
      setNote('');
    });

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
        <Card title="Tipo de movimentação">
          <div className="flex flex-col gap-4">
            <SegmentedControl
              value={dir}
              onChange={(d) => {
                setDir(d);
                setType(d === 'entrada' ? 'entrada_compra' : 'saida_avaria');
              }}
              options={[
                { value: 'entrada', label: 'Entrada', icon: ArrowDownToLine },
                { value: 'saida', label: 'Saída', icon: ArrowUpFromLine },
              ]}
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <NativeSelect
                label="Motivo"
                value={type}
                onChange={(e) => setType(e.target.value as MovementType)}
                options={types.map((t) => ({ value: t, label: MOVEMENT_LABELS[t] }))}
              />
              <Input
                label={type === 'entrada_compra' ? 'Nº da NF' : 'Referência'}
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Opcional"
              />
              <Input
                label="Observação"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Opcional"
              />
            </div>
          </div>
        </Card>
        <Card title="Bipagem" subtitle="Leitor USB ou câmera do celular. Cada leitura soma uma peça.">
          <Scanner onScan={onScan} />
        </Card>
        <Card title="Lançar por grade">
          <SearchInput
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Buscar REF ou nome"
          />
          {results.length > 0 && !product && (
            <ul className="mt-2 flex flex-col">
              {results.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setProduct(p)}
                    className="w-full cursor-pointer rounded-md border-0 bg-transparent px-2 py-2 text-left text-sm hover:bg-neutral-50"
                  >
                    <span className="font-mono text-xs text-fg-muted">{p.ref}</span> {p.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {product && (
            <div className="mt-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-ui font-semibold">
                  {product.ref} · {product.name}
                </span>
                <Button size="sm" variant="ghost" onClick={() => setProduct(null)}>
                  Trocar produto
                </Button>
              </div>
              <GridMatrix
                variants={product.product_variants.map((v) => ({
                  id: v.id,
                  color: v.color,
                  size: v.size,
                  active: v.active,
                  available: (v.stock_balances as unknown as { available: number } | null)?.available ?? 0,
                }))}
                value={gridValue}
                onChange={onGrid}
                limitByStock={dir === 'saida'}
              />
            </div>
          )}
        </Card>
      </div>
      <Card title="Resumo" subtitle={`${total} peças`} className="h-fit lg:sticky lg:top-20">
        <DataTable
          dense
          minWidth={0}
          emptyText="Bipe ou lance pela grade."
          rows={list.map((l) => ({ ...l, id: l.variant_id }))}
          columns={[
            {
              key: 'label',
              label: 'Peça',
              wrap: true,
              render: (l) => <span className="text-xs">{l.label}</span>,
            },
            {
              key: 'qty',
              label: 'Qtd.',
              align: 'right',
              render: (l) => (
                <Badge tone={dir === 'entrada' ? 'success' : 'neutral'} dot={false}>
                  {dir === 'entrada' ? `+${l.qty}` : `−${l.qty}`}
                </Badge>
              ),
            },
            {
              key: 'x',
              label: '',
              render: (l) => (
                <button
                  type="button"
                  aria-label="Remover"
                  className="cursor-pointer border-0 bg-transparent p-1 text-fg-muted"
                  onClick={() =>
                    setLines((x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== l.variant_id)))
                  }
                >
                  <Trash2 size={14} />
                </button>
              ),
            },
          ]}
        />
        <Button
          className="mt-4"
          fullWidth
          iconLeft={Check}
          disabled={!total}
          loading={pending}
          onClick={submit}
        >
          Confirmar {MOVEMENT_LABELS[type].toLowerCase()}
        </Button>
      </Card>
    </div>
  );
}
