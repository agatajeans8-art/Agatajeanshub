'use client';

import { RotateCcw, Search, Undo2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import {
  Badge,
  Button,
  Card,
  DataTable,
  Input,
  NativeSelect,
  SegmentedControl,
  useToast,
} from '@/components/ui';
import { formatBRL } from '@/lib/money';
import { findOrderForReturn, registerReturn } from '../actions';

type Order = NonNullable<Awaited<ReturnType<typeof findOrderForReturn>>>;

export function ReturnsScreen() {
  const [code, setCode] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [mode, setMode] = useState<'troca' | 'devolucao'>('troca');
  const [refund, setRefund] = useState('dinheiro');
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const items = (order?.order_items ?? []) as {
    variant_id: string;
    ref: string;
    name: string;
    color: string;
    size: string;
    sku: string;
    qty: number;
    returned_qty: number;
    unit_price_cents: number;
  }[];
  const factor =
    order && Number(order.subtotal_cents) > 0
      ? (Number(order.subtotal_cents) - Number(order.discount_cents)) / Number(order.subtotal_cents)
      : 1;
  const value = items.reduce(
    (s, i) => s + Math.round(i.unit_price_cents * (qty[i.variant_id] ?? 0) * factor),
    0,
  );
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card title="Localizar venda" subtitle="Número do comprovante ou do pedido">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const o = await findOrderForReturn(code);
              if (!o) return void toast.error('Venda não encontrada');
              if (!o.paid_at || o.status === 'cancelado')
                return void toast.warning('Venda não paga ou cancelada');
              setOrder(o);
              setQty({});
            });
          }}
        >
          <Input
            containerClassName="flex-1"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Ex.: 1234"
          />
          <Button type="submit" iconLeft={Search} loading={pending}>
            Buscar
          </Button>
        </form>
      </Card>
      {order && (
        <Card
          title={`Venda ${order.code}`}
          subtitle={(order.customers as unknown as { name: string } | null)?.name ?? 'Consumidor'}
          className="lg:col-span-2"
        >
          <div className="flex flex-col gap-4">
            <SegmentedControl
              value={mode}
              onChange={setMode}
              options={[
                { value: 'troca', label: 'Troca (gera crédito)', icon: RotateCcw },
                { value: 'devolucao', label: 'Devolução (reembolso)', icon: Undo2 },
              ]}
            />
            <DataTable
              dense
              rows={items.map((i) => ({ ...i, id: i.variant_id }))}
              columns={[
                {
                  key: 'sku',
                  label: 'Peça',
                  render: (i) => (
                    <span>
                      {i.ref} {i.name} · {i.color} {i.size}
                    </span>
                  ),
                },
                {
                  key: 'qty',
                  label: 'Vendida',
                  align: 'right',
                  render: (i) => (
                    <span>
                      {i.qty}
                      {i.returned_qty ? (
                        <Badge tone="neutral" size="sm" className="ml-1">
                          {i.returned_qty} já voltou
                        </Badge>
                      ) : null}
                    </span>
                  ),
                },
                {
                  key: 'ret',
                  label: 'Voltar',
                  align: 'right',
                  render: (i) => (
                    <input
                      aria-label={`Quantidade a devolver ${i.sku}`}
                      inputMode="numeric"
                      value={qty[i.variant_id] ?? ''}
                      onChange={(e) =>
                        setQty((q) => ({
                          ...q,
                          [i.variant_id]: Math.min(
                            i.qty - i.returned_qty,
                            Number(e.target.value.replace(/\D/g, '')) || 0,
                          ),
                        }))
                      }
                      className="w-14 rounded-xs border border-line-strong bg-card px-1.5 py-0.5 text-right font-mono text-sm outline-none focus:border-line-focus"
                    />
                  ),
                },
              ]}
            />
            {mode === 'devolucao' && (
              <NativeSelect
                label="Reembolso em"
                value={refund}
                onChange={(e) => setRefund(e.target.value)}
                options={[
                  { value: 'dinheiro', label: 'Dinheiro (sai do caixa)' },
                  { value: 'pix', label: 'Pix' },
                  { value: 'estorno_cartao', label: 'Estorno no cartão' },
                ]}
              />
            )}
            <div className="flex items-center justify-between rounded-md bg-sunken p-3">
              <span className="text-sm">
                {mode === 'troca' ? 'Crédito para a nova compra' : 'Valor a reembolsar'}
              </span>
              <span className="font-display text-2xl font-medium">{formatBRL(value)}</span>
            </div>
            <Button
              disabled={!value}
              loading={pending}
              onClick={() =>
                start(async () => {
                  const r = await registerReturn(
                    order.id,
                    Object.entries(qty)
                      .filter(([, q]) => q > 0)
                      .map(([variant_id, q]) => ({ variant_id, qty: q })),
                    mode,
                    mode === 'devolucao' ? refund : undefined,
                  );
                  if (!r.ok) return void toast.error('Não foi possível registrar', r.error);
                  toast.success(
                    mode === 'troca' ? 'Peças devolvidas ao estoque' : 'Devolução registrada',
                    formatBRL(r.data ?? 0),
                  );
                  if (mode === 'troca')
                    router.push(`/pdv?credito=${r.data}&ref=${encodeURIComponent(order.code ?? '')}`);
                  else setOrder(null);
                })
              }
            >
              {mode === 'troca' ? 'Registrar troca e ir para a nova venda' : 'Registrar devolução'}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
