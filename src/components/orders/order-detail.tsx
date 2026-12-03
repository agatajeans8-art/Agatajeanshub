'use client';

import {
  ArrowLeft,
  Ban,
  CircleCheck,
  FileText,
  Paperclip,
  Pencil,
  Printer,
  RotateCcw,
  ScanBarcode,
  Truck,
  Wallet,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  DataTable,
  Dialog,
  Input,
  NativeSelect,
  ProgressBar,
  Textarea,
  useToast,
} from '@/components/ui';
import { Scanner } from '@/components/catalog/scanner';
import { ShareButtons, type ShareData } from '@/components/orders/share';
import {
  addPayment,
  changeOrderStatus,
  pickItem,
  proofUrl,
  resetPicking,
  updateShipping,
} from '@/app/(app)/pedidos/actions';
import { createClient } from '@/lib/supabase/client';
import { STATUS_LABELS, STATUS_TONE, nextStatus, type OrderStatus } from '@/lib/orders';
import { formatBRL, parseBRL } from '@/lib/money';
import { formatDateTimeBR } from '@/lib/dates';
import { CHANNEL_LABELS, ORIGIN_LABELS, PAYMENT_LABELS, SHIPPING_LABELS } from '@/lib/labels';
import { formatPhoneBR } from '@/lib/whatsapp';
import { formatDocument } from '@/lib/doc';
import type { Role } from '@/lib/roles';
import type { OrderDetailData } from '@/lib/order-detail';

export function OrderDetail({
  order,
  role,
  storeId,
  siteUrl,
  paymentHint,
  paymentMethods,
  shippingTypes,
  basePath = '/pedidos',
}: {
  order: OrderDetailData;
  role: Role;
  storeId: string;
  siteUrl: string;
  paymentHint?: string;
  paymentMethods: string[];
  shippingTypes: string[];
  basePath?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const status = order.status as OrderStatus;
  const items = order.order_items ?? [];
  const payments = (order.payments ?? []).filter((p) => p.status === 'confirmado');
  const paid = payments.reduce((s, p) => s + Number(p.amount_cents) - Number(p.change_cents), 0);
  const remaining = Math.max(0, Number(order.total_cents) - paid);
  const customer = order.customers as unknown as {
    id: string;
    name: string;
    trade_name: string | null;
    whatsapp: string | null;
    city: string | null;
    state: string | null;
    document: string | null;
  } | null;
  const seller = (order.profiles as unknown as { full_name: string } | null)?.full_name;
  const isManager = role === 'admin' || role === 'gerente';
  const canFulfill = isManager || role === 'estoque';
  const canSell = isManager || role === 'vendedora' || role === 'caixa';
  const editable = ['rascunho', 'aguardando_pagamento'].includes(status) && canSell;

  const [pay, setPay] = useState({
    method: paymentMethods[0] ?? 'pix',
    amount: (remaining / 100).toFixed(2).replace('.', ','),
    installments: '1',
  });
  const [file, setFile] = useState<File | null>(null);
  const [ship, setShip] = useState({
    type: order.shipping_type ?? '',
    cost: (Number(order.shipping_cents) / 100).toFixed(2).replace('.', ','),
    carrier: order.shipping_carrier ?? '',
    tracking: order.tracking_code ?? '',
  });
  const [cancel, setCancel] = useState<{ open: boolean; reason: string }>({ open: false, reason: '' });
  const [picks, setPicks] = useState<Record<string, number>>(
    Object.fromEntries(items.map((i) => [i.id, i.picked_qty])),
  );

  const share: ShareData = {
    code: order.code ?? '',
    public_token: order.public_token,
    subtotal_cents: Number(order.subtotal_cents),
    discount_cents: Number(order.discount_cents),
    shipping_cents: Number(order.shipping_cents),
    total_cents: Number(order.total_cents),
    shipping_type: order.shipping_type,
    customers: customer,
    profiles: seller ? { full_name: seller } : null,
    order_items: items,
  };

  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, success: string) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return void toast.error('Não foi possível concluir', r.error);
      toast.success(success);
      router.refresh();
    });

  const submitPayment = () =>
    start(async () => {
      const amount = parseBRL(pay.amount);
      if (!amount) return void toast.warning('Informe o valor');
      let path: string | null = null;
      if (file) {
        const supabase = createClient();
        path = `${storeId}/${order.id}/${crypto.randomUUID()}.${file.name.split('.').pop() ?? 'jpg'}`;
        const { error } = await supabase.storage
          .from('payment-proofs')
          .upload(path, file, { contentType: file.type });
        if (error) return void toast.error('Falha no envio do comprovante', error.message);
      }
      const r = await addPayment(order.id, pay.method, amount, path, Number(pay.installments) || 1);
      if (!r.ok) return void toast.error('Não foi possível registrar', r.error);
      toast.success('Pagamento registrado');
      setFile(null);
      router.refresh();
    });

  const totalPicked = items.reduce((s, i) => s + (picks[i.id] ?? 0), 0);
  const totalQty = items.reduce((s, i) => s + i.qty, 0);
  const onPick = (code: string) =>
    start(async () => {
      const r = await pickItem(order.id, code);
      if (r.result === 'ok') {
        const it = items.find((i) => i.sku === r.sku);
        if (it) setPicks((p) => ({ ...p, [it.id]: r.picked ?? (p[it.id] ?? 0) + 1 }));
        if (navigator.vibrate) navigator.vibrate(40);
        if (r.complete) toast.success('Conferência completa', 'Todas as peças bateram com o pedido.');
      } else if (r.result === 'excess')
        toast.warning('Peça a mais', `${r.sku}: já conferidas ${r.picked}/${r.qty}`);
      else if (r.result === 'not_in_order') toast.error('Peça não pertence ao pedido', code);
      else toast.error('Erro na bipagem');
    });

  const nx = nextStatus(status);
  const fulfillSteps: OrderStatus[] = ['em_separacao', 'conferido', 'embalado', 'enviado', 'entregue'];
  const showPicking = canFulfill && ['pago', 'em_separacao'].includes(status) && order.channel === 'whatsapp';

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ButtonLink href={basePath} variant="ghost" iconLeft={ArrowLeft}>
            Pedidos
          </ButtonLink>
          <h2 className="font-mono text-2xl font-semibold">{order.code}</h2>
          <Badge tone={STATUS_TONE[status]}>{STATUS_LABELS[status]}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          {editable && (
            <ButtonLink href={`${basePath}/${order.id}/editar`} variant="secondary" iconLeft={Pencil}>
              Editar
            </ButtonLink>
          )}
          {order.channel === 'whatsapp' && (
            <ButtonLink
              href={`/pedidos/${order.id}/romaneio`}
              variant="secondary"
              iconLeft={Printer}
              target="_blank"
            >
              Romaneio
            </ButtonLink>
          )}
          {order.channel === 'pdv' && (
            <ButtonLink href={`/pdv/comprovante/${order.id}`} variant="secondary" iconLeft={FileText}>
              Comprovante
            </ButtonLink>
          )}
          {status !== 'cancelado' &&
            !['enviado', 'entregue'].includes(status) &&
            (isManager || (canSell && ['rascunho', 'aguardando_pagamento'].includes(status))) && (
              <Button variant="ghost" iconLeft={Ban} onClick={() => setCancel({ open: true, reason: '' })}>
                Cancelar
              </Button>
            )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
          <Card
            title="Itens"
            subtitle={`${order.items_count} peças`}
            padded={false}
            bodyClassName="px-4 pb-4"
          >
            <DataTable
              dense
              rows={items.map((i) => ({ ...i }))}
              columns={[
                {
                  key: 'ref',
                  label: 'Produto',
                  render: (i) => (
                    <span>
                      <span className="font-mono text-xs text-fg-muted">{i.ref}</span> {i.name}
                    </span>
                  ),
                },
                { key: 'color', label: 'Cor' },
                { key: 'size', label: 'Tam.', align: 'center' },
                { key: 'qty', label: 'Qtd.', align: 'right' },
                {
                  key: 'unit_price_cents',
                  label: 'Unit.',
                  align: 'right',
                  hideOnMobile: true,
                  render: (i) => formatBRL(i.unit_price_cents),
                },
                {
                  key: 'total_cents',
                  label: 'Total',
                  align: 'right',
                  render: (i) => (
                    <span className="inline-flex items-center gap-1.5">
                      {i.closed_grid_qty > 0 && (
                        <Badge tone="brand" size="sm" dot={false}>
                          grade
                        </Badge>
                      )}
                      {formatBRL(i.total_cents)}
                    </span>
                  ),
                },
              ]}
            />
          </Card>

          {showPicking && (
            <Card
              title="Separação e conferência"
              subtitle="Bipe cada peça. O sistema confere com o pedido."
              action={
                <Button
                  size="sm"
                  variant="ghost"
                  iconLeft={RotateCcw}
                  onClick={() => act(() => resetPicking(order.id), 'Conferência reiniciada')}
                >
                  Reiniciar
                </Button>
              }
            >
              <div className="flex flex-col gap-3">
                {status === 'pago' && (
                  <Button
                    iconLeft={ScanBarcode}
                    onClick={() =>
                      act(() => changeOrderStatus(order.id, 'em_separacao'), 'Separação iniciada')
                    }
                  >
                    Iniciar separação
                  </Button>
                )}
                {status === 'em_separacao' && <Scanner onScan={onPick} />}
                <ProgressBar
                  value={totalPicked}
                  max={totalQty}
                  variant={totalPicked === totalQty ? 'success' : 'brand'}
                  label="Peças conferidas"
                  valueLabel={`${totalPicked}/${totalQty}`}
                />
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {items.map((i) => {
                    const p = picks[i.id] ?? 0;
                    return (
                      <li
                        key={i.id}
                        className={`flex items-center justify-between rounded-sm border px-2.5 py-1.5 text-sm ${p === i.qty ? 'border-green-400 bg-green-100' : 'border-line-subtle'}`}
                      >
                        <span className="font-mono text-xs">{i.sku}</span>
                        <span className="font-mono font-semibold">
                          {p}/{i.qty}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {status === 'em_separacao' && (
                  <Button
                    variant="success"
                    iconLeft={CircleCheck}
                    disabled={totalPicked !== totalQty && !isManager}
                    onClick={() => act(() => changeOrderStatus(order.id, 'conferido'), 'Pedido conferido')}
                  >
                    Marcar como conferido
                  </Button>
                )}
              </div>
            </Card>
          )}

          <Card title="Histórico">
            <ol className="flex flex-col gap-3">
              {(order.order_status_history ?? [])
                .sort((a, b) => a.created_at.localeCompare(b.created_at))
                .map((h) => (
                  <li key={h.id} className="flex gap-3">
                    <span className="mt-1.5 size-2 flex-none rounded-pill bg-navy-800" />
                    <div>
                      <div className="text-sm">
                        <b className="font-semibold">{STATUS_LABELS[h.to_status as OrderStatus]}</b>
                        {h.note && <span className="text-fg-muted"> · {h.note}</span>}
                      </div>
                      <div className="type-caption text-fg-muted">
                        {formatDateTimeBR(h.created_at)} ·{' '}
                        {(h.profiles as unknown as { full_name: string } | null)?.full_name ?? 'Sistema'}
                      </div>
                    </div>
                  </li>
                ))}
            </ol>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card title="Resumo">
            <dl className="flex flex-col gap-1.5 text-sm">
              <Row k="Cliente" v={customer ? customer.trade_name || customer.name : 'Consumidor'} />
              {customer?.whatsapp && <Row k="WhatsApp" v={formatPhoneBR(customer.whatsapp)} />}
              {customer?.document && <Row k="CPF/CNPJ" v={formatDocument(customer.document)} />}
              {customer?.city && <Row k="Cidade" v={`${customer.city}/${customer.state}`} />}
              <Row k="Vendedora" v={seller ?? '—'} />
              <Row k="Canal" v={CHANNEL_LABELS[order.channel] ?? order.channel} />
              <Row k="Origem" v={ORIGIN_LABELS[order.origin] ?? order.origin} />
              <Row k="Criado" v={formatDateTimeBR(order.created_at)} />
              {order.paid_at && <Row k="Pago" v={formatDateTimeBR(order.paid_at)} />}
              <div className="my-1 border-t border-line-subtle" />
              <Row k="Subtotal" v={formatBRL(order.subtotal_cents)} />
              {Number(order.discount_cents) > 0 && (
                <Row k="Desconto" v={`−${formatBRL(order.discount_cents)}`} />
              )}
              <Row k="Frete" v={formatBRL(order.shipping_cents)} />
              <div className="flex items-baseline justify-between pt-1">
                <dt className="font-semibold">Total</dt>
                <dd className="font-display text-2xl font-medium">{formatBRL(order.total_cents)}</dd>
              </div>
              {(role === 'vendedora' || isManager) && Number(order.commission_cents) > 0 && (
                <Row k="Comissão" v={formatBRL(order.commission_cents)} />
              )}
            </dl>
            {order.notes && <p className="mt-3 rounded-sm bg-sunken p-2.5 type-caption">{order.notes}</p>}
            {order.channel === 'whatsapp' && status !== 'cancelado' && (
              <div className="mt-4">
                <ShareButtons data={share} siteUrl={siteUrl} paymentHint={paymentHint} />
              </div>
            )}
          </Card>

          {status !== 'cancelado' && order.channel === 'whatsapp' && (
            <Card
              title="Pagamento"
              subtitle={remaining > 0 ? `Falta ${formatBRL(remaining)}` : 'Total recebido'}
            >
              <ul className="mb-3 flex flex-col gap-2">
                {payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-2">
                      <Wallet size={14} className="text-fg-muted" />
                      {PAYMENT_LABELS[p.method] ?? p.method}
                      {p.installments > 1 && ` ${p.installments}x`}
                    </span>
                    <span className="flex items-center gap-2">
                      {p.proof_path && (
                        <button
                          type="button"
                          className="cursor-pointer border-0 bg-transparent p-0 text-navy-600"
                          aria-label="Ver comprovante"
                          onClick={async () => {
                            const u = await proofUrl(p.proof_path!);
                            if (u) window.open(u, '_blank');
                          }}
                        >
                          <Paperclip size={14} />
                        </button>
                      )}
                      <b className="font-mono">{formatBRL(p.amount_cents)}</b>
                    </span>
                  </li>
                ))}
              </ul>
              {canSell && ['rascunho', 'aguardando_pagamento'].includes(status) && (
                <div className="flex flex-col gap-3">
                  {remaining > 0 && (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <NativeSelect
                          size="sm"
                          label="Forma"
                          value={pay.method}
                          onChange={(e) => setPay({ ...pay, method: e.target.value })}
                          options={paymentMethods
                            .filter((m) => m !== 'dinheiro')
                            .map((m) => ({ value: m, label: PAYMENT_LABELS[m] ?? m }))}
                        />
                        <Input
                          size="sm"
                          label="Valor"
                          prefix="R$"
                          value={pay.amount}
                          onChange={(e) => setPay({ ...pay, amount: e.target.value })}
                          inputMode="decimal"
                        />
                      </div>
                      {pay.method === 'cartao_credito' && (
                        <Input
                          size="sm"
                          label="Parcelas"
                          value={pay.installments}
                          onChange={(e) => setPay({ ...pay, installments: e.target.value })}
                          inputMode="numeric"
                        />
                      )}
                      <label className="flex cursor-pointer items-center gap-2 type-caption text-fg-muted">
                        <Paperclip size={14} />
                        <span className="underline">{file ? file.name : 'Anexar comprovante'}</span>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          hidden
                          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                        />
                      </label>
                      <Button variant="secondary" loading={pending} onClick={submitPayment}>
                        Registrar pagamento
                      </Button>
                    </>
                  )}
                  {remaining === 0 && (
                    <Button
                      variant="success"
                      iconLeft={CircleCheck}
                      loading={pending}
                      onClick={() =>
                        act(
                          () => changeOrderStatus(order.id, 'pago'),
                          'Pagamento confirmado — estoque baixado',
                        )
                      }
                    >
                      Confirmar pagamento
                    </Button>
                  )}
                  {status === 'rascunho' && (
                    <Button
                      variant="ghost"
                      onClick={() =>
                        act(() => changeOrderStatus(order.id, 'aguardando_pagamento'), 'Aguardando pagamento')
                      }
                    >
                      Marcar como aguardando pagamento
                    </Button>
                  )}
                </div>
              )}
            </Card>
          )}

          {status !== 'cancelado' && order.channel === 'whatsapp' && (canFulfill || canSell) && (
            <Card title="Frete e envio">
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-2">
                  <NativeSelect
                    size="sm"
                    label="Tipo"
                    value={ship.type}
                    onChange={(e) => setShip({ ...ship, type: e.target.value })}
                    placeholder="A definir"
                    options={shippingTypes.map((s) => ({ value: s, label: SHIPPING_LABELS[s] ?? s }))}
                  />
                  <Input
                    size="sm"
                    label="Valor"
                    prefix="R$"
                    value={ship.cost}
                    disabled={!editable}
                    onChange={(e) => setShip({ ...ship, cost: e.target.value })}
                    inputMode="decimal"
                  />
                </div>
                <Input
                  size="sm"
                  label="Transportadora / excursão"
                  value={ship.carrier}
                  onChange={(e) => setShip({ ...ship, carrier: e.target.value })}
                />
                <Input
                  size="sm"
                  label="Código de rastreio"
                  value={ship.tracking}
                  onChange={(e) => setShip({ ...ship, tracking: e.target.value })}
                  className="font-mono"
                />
                <Button
                  variant="secondary"
                  iconLeft={Truck}
                  loading={pending}
                  onClick={() =>
                    act(
                      () =>
                        updateShipping(order.id, {
                          shipping_type: ship.type || null,
                          shipping_cents: parseBRL(ship.cost) ?? 0,
                          carrier: ship.carrier || null,
                          tracking: ship.tracking || null,
                        }),
                      'Frete atualizado',
                    )
                  }
                >
                  Salvar frete
                </Button>
                {canFulfill &&
                  nx &&
                  fulfillSteps.includes(nx) &&
                  status !== 'pago' &&
                  status !== 'em_separacao' && (
                    <Button
                      iconLeft={CircleCheck}
                      onClick={() =>
                        act(
                          () => changeOrderStatus(order.id, nx, undefined, ship.tracking || undefined),
                          STATUS_LABELS[nx],
                        )
                      }
                    >
                      Marcar como {STATUS_LABELS[nx].toLowerCase()}
                    </Button>
                  )}
              </div>
            </Card>
          )}
        </div>
      </div>

      <Dialog
        open={cancel.open}
        onClose={() => setCancel({ open: false, reason: '' })}
        icon={Ban}
        title={`Cancelar ${order.code}?`}
        description={
          order.paid_at
            ? 'As peças voltam ao estoque e os pagamentos são marcados como estornados.'
            : 'A reserva de estoque é liberada.'
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setCancel({ open: false, reason: '' })}>
              Voltar
            </Button>
            <Button
              variant="danger"
              loading={pending}
              onClick={() =>
                act(
                  () => changeOrderStatus(order.id, 'cancelado', cancel.reason || 'Cancelado'),
                  'Pedido cancelado',
                )
              }
            >
              Cancelar pedido
            </Button>
          </>
        }
      >
        <Textarea
          label="Motivo"
          value={cancel.reason}
          onChange={(e) => setCancel({ ...cancel, reason: e.target.value })}
          rows={2}
        />
      </Dialog>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-fg-muted">{k}</dt>
      <dd className="min-w-0 truncate text-right">{v}</dd>
    </div>
  );
}
