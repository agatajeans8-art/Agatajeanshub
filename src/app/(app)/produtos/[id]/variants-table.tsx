'use client';

import { useState, useTransition } from 'react';
import { Badge, DataTable, Switch, useToast } from '@/components/ui';
import { updateVariant } from '../actions';

interface V {
  id: string;
  color: string;
  size: string;
  sku: string;
  ean: string;
  min_stock: number;
  active: boolean;
  on_hand: number;
  reserved: number;
  available: number;
  [k: string]: unknown;
}

export function VariantsTable({ variants, canEdit }: { variants: V[]; canEdit: boolean }) {
  const [rows, setRows] = useState(variants);
  const [, start] = useTransition();
  const toast = useToast();
  const patch = (id: string, p: Partial<V>) => {
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...p } : x)));
    start(async () => {
      const res = await updateVariant(id, { min_stock: p.min_stock, active: p.active });
      if (!res.ok) toast.error('Não foi possível salvar', res.error);
    });
  };
  return (
    <DataTable
      dense
      minWidth={640}
      rows={rows}
      columns={[
        { key: 'color', label: 'Cor', render: (v) => <span className="font-medium">{v.color}</span> },
        {
          key: 'size',
          label: 'Tam.',
          align: 'center',
          render: (v) => <span className="font-mono">{v.size}</span>,
        },
        {
          key: 'sku',
          label: 'SKU / EAN',
          render: (v) => (
            <div className="flex flex-col">
              <span className="font-mono text-xs">{v.sku}</span>
              <span className="font-mono text-2xs text-fg-muted">{v.ean}</span>
            </div>
          ),
        },
        { key: 'on_hand', label: 'Físico', align: 'right' },
        { key: 'reserved', label: 'Reserv.', align: 'right', hideOnMobile: true },
        {
          key: 'available',
          label: 'Disp.',
          align: 'right',
          render: (v) => (
            <Badge
              tone={v.available <= 0 ? 'danger' : v.available <= v.min_stock ? 'warning' : 'neutral'}
              dot={false}
              size="sm"
            >
              {v.available}
            </Badge>
          ),
        },
        {
          key: 'min_stock',
          label: 'Mínimo',
          align: 'right',
          render: (v) =>
            canEdit ? (
              <input
                aria-label={`Mínimo ${v.sku}`}
                defaultValue={v.min_stock}
                inputMode="numeric"
                onBlur={(e) => {
                  const n = Number(e.target.value) || 0;
                  if (n !== v.min_stock) patch(v.id, { min_stock: n });
                }}
                className="w-12 rounded-xs border border-line-strong bg-card px-1.5 py-0.5 text-right font-mono text-sm outline-none focus:border-line-focus"
              />
            ) : (
              v.min_stock
            ),
        },
        {
          key: 'active',
          label: 'Ativa',
          align: 'center',
          render: (v) =>
            canEdit ? (
              <Switch size="sm" checked={v.active} onChange={(a) => patch(v.id, { active: a })} />
            ) : v.active ? (
              'Sim'
            ) : (
              'Não'
            ),
        },
      ]}
    />
  );
}
