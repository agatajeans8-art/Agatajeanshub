'use client';

import { ArrowDownToLine, ArrowUpFromLine, Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Button, Card, DataTable, Dialog, Input, StatCard, useToast } from '@/components/ui';
import { formatBRL, parseBRL } from '@/lib/money';
import { formatDateTimeBR } from '@/lib/dates';
import { PAYMENT_LABELS } from '@/lib/labels';
import { cashMovement, closeCash } from '../actions';

interface Report {
  opening_cents: number;
  by_method: Record<string, number>;
  cash_sales_cents: number;
  sangria_cents: number;
  suprimento_cents: number;
  refunds_cents: number;
  expected_cash_cents: number;
  orders: number;
  total_cents: number;
  opened_at: string;
}

export function CashPanel({
  report,
  movements,
}: {
  report: Report;
  movements: { id: string; type: string; amount_cents: number; note: string | null; created_at: string }[];
}) {
  const [dlg, setDlg] = useState<null | 'sangria' | 'suprimento' | 'fechar'>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [closed, setClosed] = useState<Report | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();
  const r = closed ?? report;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          variant="card"
          label="Vendas no turno"
          value={r.orders}
          caption={formatBRL(r.total_cents)}
        />
        <StatCard variant="card" label="Fundo de troco" value={formatBRL(r.opening_cents)} />
        <StatCard
          variant="card"
          label="Sangrias / suprimentos"
          value={`−${formatBRL(r.sangria_cents)}`}
          caption={`+${formatBRL(r.suprimento_cents)} suprimento`}
        />
        <StatCard
          variant="card"
          label="Dinheiro esperado na gaveta"
          value={formatBRL(r.expected_cash_cents)}
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Por forma de pagamento" className="lg:col-span-2">
          <ul className="flex flex-col divide-y divide-[var(--border-subtle)]">
            {Object.entries(r.by_method).map(([m, v]) => (
              <li key={m} className="flex justify-between py-2 text-sm">
                <span>{PAYMENT_LABELS[m] ?? m}</span>
                <b className="font-mono">{formatBRL(v)}</b>
              </li>
            ))}
            {!Object.keys(r.by_method).length && (
              <li className="py-4 type-caption text-fg-muted">Nenhum pagamento ainda.</li>
            )}
            {r.refunds_cents > 0 && (
              <li className="flex justify-between py-2 text-sm text-negative">
                <span>Devoluções em dinheiro</span>
                <b className="font-mono">−{formatBRL(r.refunds_cents)}</b>
              </li>
            )}
          </ul>
        </Card>
        <Card title="Ações">
          {closed ? (
            <p className="type-caption text-positive">Caixa fechado. Bom descanso!</p>
          ) : (
            <div className="flex flex-col gap-2">
              <Button variant="secondary" iconLeft={ArrowUpFromLine} onClick={() => setDlg('sangria')}>
                Sangria
              </Button>
              <Button variant="secondary" iconLeft={ArrowDownToLine} onClick={() => setDlg('suprimento')}>
                Suprimento
              </Button>
              <Button
                iconLeft={Lock}
                onClick={() => {
                  setAmount((r.expected_cash_cents / 100).toFixed(2).replace('.', ','));
                  setDlg('fechar');
                }}
              >
                Fechar caixa
              </Button>
            </div>
          )}
        </Card>
      </div>
      {movements.length > 0 && (
        <Card title="Movimentos de caixa" padded={false} bodyClassName="px-4 pb-4">
          <DataTable
            dense
            rows={movements}
            columns={[
              { key: 'created_at', label: 'Hora', render: (m) => formatDateTimeBR(m.created_at) },
              {
                key: 'type',
                label: 'Tipo',
                render: (m) =>
                  m.type === 'sangria' ? 'Sangria' : m.type === 'suprimento' ? 'Suprimento' : 'Devolução',
              },
              { key: 'note', label: 'Obs.', render: (m) => m.note ?? '—' },
              {
                key: 'amount_cents',
                label: 'Valor',
                align: 'right',
                render: (m) => formatBRL(m.amount_cents),
              },
            ]}
          />
        </Card>
      )}
      <Dialog
        open={!!dlg}
        onClose={() => setDlg(null)}
        title={dlg === 'fechar' ? 'Fechar caixa' : dlg === 'sangria' ? 'Sangria' : 'Suprimento'}
        description={
          dlg === 'fechar'
            ? `Conte o dinheiro da gaveta. Esperado: ${formatBRL(r.expected_cash_cents)}.`
            : 'Retirada ou reforço de dinheiro na gaveta.'
        }
        footer={
          <Button
            loading={pending}
            onClick={() =>
              start(async () => {
                const v = parseBRL(amount) ?? 0;
                if (dlg === 'fechar') {
                  const res = await closeCash(v, note);
                  if (!res.ok) return void toast.error('Não foi possível fechar', res.error);
                  setClosed(res.data as unknown as Report);
                  const diff = Number((res.data as { difference_cents?: number })?.difference_cents ?? 0);
                  toast.success('Caixa fechado', diff ? `Diferença de ${formatBRL(diff)}` : 'Sem diferença');
                } else if (dlg) {
                  if (!v) return void toast.warning('Informe o valor');
                  const res = await cashMovement(dlg, v, note);
                  if (!res.ok) return void toast.error('Não foi possível registrar', res.error);
                  toast.success(dlg === 'sangria' ? 'Sangria registrada' : 'Suprimento registrado');
                }
                setDlg(null);
                setAmount('');
                setNote('');
                router.refresh();
              })
            }
          >
            Confirmar
          </Button>
        }
      >
        <div className="flex flex-col gap-3">
          <Input
            label={dlg === 'fechar' ? 'Dinheiro contado' : 'Valor'}
            prefix="R$"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            autoFocus
          />
          <Input label="Observação" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      </Dialog>
    </div>
  );
}
