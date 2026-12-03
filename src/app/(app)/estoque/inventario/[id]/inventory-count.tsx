'use client';

import { CheckCheck, Send, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { Badge, Button, Card, DataTable, SegmentedControl, StatCard, useToast } from '@/components/ui';
import { Scanner } from '@/components/catalog/scanner';
import { approveInventory, setCount, setInventoryStatus } from '../../actions';

interface Item {
  id: string;
  variant_id: string;
  expected: number;
  counted: number | null;
  sku: string;
  ean: string;
  color: string;
  size: string;
  ref: string;
  name: string;
  [k: string]: unknown;
}

export function InventoryCount({
  inventory,
  items,
  canApprove,
}: {
  inventory: { id: string; name: string; status: string };
  items: Item[];
  canApprove: boolean;
}) {
  const [rows, setRows] = useState(items);
  const [filter, setFilter] = useState<'todos' | 'pendentes' | 'diferencas'>('todos');
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const editable = inventory.status === 'aberto' || inventory.status === 'em_aprovacao';

  const save = (id: string, counted: number | null) => {
    setRows((r) => r.map((x) => (x.id === id ? { ...x, counted } : x)));
    start(async () => {
      const res = await setCount(id, counted);
      if (!res.ok) toast.error('Falha ao salvar contagem', res.error);
    });
  };
  const onScan = (code: string) => {
    const it = rows.find((r) => r.ean === code || r.sku === code.toUpperCase());
    if (!it) return void toast.warning('Código fora deste inventário', code);
    save(it.id, (it.counted ?? 0) + 1);
  };
  const stats = useMemo(() => {
    const counted = rows.filter((r) => r.counted !== null);
    const diffs = counted.filter((r) => r.counted !== r.expected);
    return {
      counted: counted.length,
      diffs: diffs.length,
      net: diffs.reduce((s, r) => s + ((r.counted ?? 0) - r.expected), 0),
    };
  }, [rows]);
  const shown = rows.filter((r) =>
    filter === 'pendentes'
      ? r.counted === null
      : filter === 'diferencas'
        ? r.counted !== null && r.counted !== r.expected
        : true,
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard variant="card" label="Itens contados" value={`${stats.counted}/${rows.length}`} />
        <StatCard variant="card" label="Com diferença" value={stats.diffs} />
        <StatCard
          variant="card"
          label="Saldo da diferença"
          value={stats.net > 0 ? `+${stats.net}` : stats.net}
          suffix="pç"
        />
        <StatCard
          variant="card"
          label="Situação"
          value={
            inventory.status === 'aberto'
              ? 'Em contagem'
              : inventory.status === 'em_aprovacao'
                ? 'Em aprovação'
                : inventory.status === 'aprovado'
                  ? 'Aprovado'
                  : 'Cancelado'
          }
        />
      </div>
      {editable && (
        <Card title={inventory.name} subtitle="Bipe as peças: cada leitura soma 1 na contagem.">
          <Scanner onScan={onScan} />
        </Card>
      )}
      <Card
        padded={false}
        className="p-4"
        title={
          <SegmentedControl
            size="sm"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'todos', label: 'Todos' },
              { value: 'pendentes', label: 'Pendentes' },
              { value: 'diferencas', label: 'Diferenças' },
            ]}
          />
        }
        action={
          editable && (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="ghost"
                iconLeft={X}
                onClick={() =>
                  start(async () => {
                    await setInventoryStatus(inventory.id, 'cancelado');
                    router.refresh();
                  })
                }
              >
                Cancelar
              </Button>
              {inventory.status === 'aberto' && (
                <Button
                  size="sm"
                  variant="secondary"
                  iconLeft={Send}
                  onClick={() =>
                    start(async () => {
                      await setInventoryStatus(inventory.id, 'em_aprovacao');
                      toast.success('Enviado para aprovação');
                      router.refresh();
                    })
                  }
                >
                  Enviar para aprovação
                </Button>
              )}
              {canApprove && (
                <Button
                  size="sm"
                  variant="success"
                  iconLeft={CheckCheck}
                  loading={pending}
                  onClick={() =>
                    start(async () => {
                      const r = await approveInventory(inventory.id);
                      if (!r.ok) return void toast.error('Não foi possível aprovar', r.error);
                      toast.success('Inventário aprovado', r.message);
                      router.refresh();
                    })
                  }
                >
                  Aprovar ajustes
                </Button>
              )}
            </div>
          )
        }
      >
        <DataTable
          dense
          rows={shown}
          columns={[
            { key: 'sku', label: 'SKU', render: (r) => <span className="font-mono text-xs">{r.sku}</span> },
            { key: 'name', label: 'Produto', hideOnMobile: true, render: (r) => `${r.ref} ${r.name}` },
            { key: 'color', label: 'Cor' },
            { key: 'size', label: 'Tam.', align: 'center' },
            { key: 'expected', label: 'Esperado', align: 'right' },
            {
              key: 'counted',
              label: 'Contado',
              align: 'right',
              render: (r) =>
                editable ? (
                  <input
                    aria-label={`Contagem ${r.sku}`}
                    inputMode="numeric"
                    value={r.counted ?? ''}
                    onChange={(e) =>
                      save(r.id, e.target.value === '' ? null : Number(e.target.value.replace(/\D/g, '')))
                    }
                    className="w-14 rounded-xs border border-line-strong bg-card px-1.5 py-0.5 text-right font-mono text-sm outline-none focus:border-line-focus"
                  />
                ) : (
                  (r.counted ?? '—')
                ),
            },
            {
              key: 'diff',
              label: 'Dif.',
              align: 'right',
              render: (r) => {
                if (r.counted === null) return <span className="text-fg-subtle">—</span>;
                const d = r.counted - r.expected;
                return d === 0 ? (
                  <Badge tone="success" dot={false} size="sm">
                    ok
                  </Badge>
                ) : (
                  <Badge tone={d > 0 ? 'info' : 'danger'} dot={false} size="sm">
                    {d > 0 ? `+${d}` : d}
                  </Badge>
                );
              },
            },
          ]}
        />
      </Card>
    </div>
  );
}
