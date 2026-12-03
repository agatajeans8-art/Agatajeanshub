'use client';

import {
  CircleCheck,
  CircleAlert,
  Plus,
  Save,
  Send,
  Shirt,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Dialog,
  Input,
  NativeSelect,
  ProgressBar,
  SearchInput,
  Textarea,
  useToast,
} from '@/components/ui';
import { GridMatrix } from '@/components/catalog/grid-matrix';
import { CustomerQuickForm } from '@/components/orders/customer-quick-form';
import { ShareButtons, type ShareData } from '@/components/orders/share';
import { searchCustomers } from '@/app/(app)/clientes/actions';
import { searchProducts } from '@/app/(app)/produtos/actions';
import { getOrderShare, saveOrder, verifyManager } from '@/app/(app)/pedidos/actions';
import {
  checkMinimumOrder,
  orderTotals,
  priceRefLines,
  type CartLine,
  type MinimumOrderRule,
} from '@/lib/orders';
import { formatBRL, parseBRL } from '@/lib/money';
import { ORIGIN_LABELS, SHIPPING_LABELS } from '@/lib/labels';
import { formatPhoneBR } from '@/lib/whatsapp';
import { cn } from '@/lib/cn';

type Product = Awaited<ReturnType<typeof searchProducts>>[number];
type Customer = Awaited<ReturnType<typeof searchCustomers>>[number];

export interface BuilderInitial {
  id: string;
  customer: Customer | null;
  origin: string;
  discount_cents: number;
  shipping_cents: number;
  shipping_type: string | null;
  notes: string | null;
  products: Product[];
  qty: Record<string, number>;
}

export function OrderBuilder({
  grids,
  minRule,
  discountLimitBps,
  shippingTypes,
  siteUrl,
  paymentHint,
  backHref,
  initial,
}: {
  grids: Record<string, string[]>;
  minRule: MinimumOrderRule;
  discountLimitBps: number;
  shippingTypes: string[];
  siteUrl: string;
  paymentHint?: string;
  backHref: string;
  initial?: BuilderInitial;
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [customer, setCustomer] = useState<Customer | null>(initial?.customer ?? null);
  const [cTerm, setCTerm] = useState('');
  const [cResults, setCResults] = useState<Customer[]>([]);
  const [newCustomer, setNewCustomer] = useState(false);
  const [origin, setOrigin] = useState(initial?.origin ?? 'organico');
  const [pTerm, setPTerm] = useState('');
  const [pResults, setPResults] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>(initial?.products ?? []);
  const [qty, setQty] = useState<Record<string, number>>(initial?.qty ?? {});
  const [discount, setDiscount] = useState(
    initial?.discount_cents ? (initial.discount_cents / 100).toFixed(2).replace('.', ',') : '',
  );
  const [discountMode, setDiscountMode] = useState<'valor' | 'pct'>('valor');
  const [shippingType, setShippingType] = useState(initial?.shipping_type ?? '');
  const [shipping, setShipping] = useState(
    initial?.shipping_cents ? (initial.shipping_cents / 100).toFixed(2).replace('.', ',') : '',
  );
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [approval, setApproval] = useState<{ open: boolean; by?: string }>({ open: false });
  const [mgr, setMgr] = useState({ email: '', password: '' });
  const [saved, setSaved] = useState<ShareData | null>(null);
  const [orderId, setOrderId] = useState<string | undefined>(initial?.id);

  useEffect(() => {
    if (customer) return;
    const t = setTimeout(() => start(async () => setCResults(await searchCustomers(cTerm, 8))), 250);
    return () => clearTimeout(t);
  }, [cTerm, customer]);
  useEffect(() => {
    const t = setTimeout(() => start(async () => setPResults(await searchProducts(pTerm, 10))), 250);
    return () => clearTimeout(t);
  }, [pTerm]);

  // precificação (espelho do servidor)
  const priced = useMemo(() => {
    return products.map((p) => {
      const lines: CartLine[] = p.product_variants
        .filter((v) => (qty[v.id] ?? 0) > 0)
        .map((v) => ({ product_id: p.id, variant_id: v.id, color: v.color, size: v.size, qty: qty[v.id]! }));
      const pl = priceRefLines(
        {
          wholesale_price_cents: p.wholesale_price_cents,
          closed_grid_discount_bps: p.closed_grid_discount_bps,
          grid_sizes: grids[p.grid_id ?? ''] ?? [],
          tiers: (p.product_price_tiers ?? []) as { min_qty: number; price_cents: number }[],
        },
        lines,
      );
      return {
        product: p,
        lines: pl,
        qty: pl.reduce((s, l) => s + l.qty, 0),
        total: pl.reduce((s, l) => s + l.total_cents, 0),
        grids: pl.reduce((s, l) => s + l.closed_grid_qty, 0),
      };
    });
  }, [products, qty, grids]);
  const allLines = priced.flatMap((p) => p.lines);
  const subtotal = allLines.reduce((s, l) => s + l.total_cents, 0);
  const discountCents =
    discountMode === 'pct'
      ? Math.round((subtotal * (Number(discount.replace(',', '.')) || 0)) / 100)
      : (parseBRL(discount) ?? 0);
  const shippingCents = parseBRL(shipping) ?? 0;
  const totals = orderTotals(allLines, discountCents, shippingCents);
  const min = checkMinimumOrder(minRule, totals.items_count, totals.subtotal_cents - totals.discount_cents);
  const overLimit = subtotal > 0 && totals.discount_cents * 10000 > subtotal * discountLimitBps;
  const minProgress = minRule.min_pieces > 0 ? (totals.items_count / minRule.min_pieces) * 100 : 100;

  const addProduct = (p: Product) => {
    setProducts((x) => (x.some((y) => y.id === p.id) ? x : [p, ...x]));
    setPTerm('');
  };
  const removeProduct = (p: Product) => {
    setProducts((x) => x.filter((y) => y.id !== p.id));
    setQty((q) =>
      Object.fromEntries(Object.entries(q).filter(([k]) => !p.product_variants.some((v) => v.id === k))),
    );
  };

  const submit = (status: 'rascunho' | 'aguardando_pagamento') => {
    if (!customer) return void toast.warning('Escolha a cliente');
    if (!totals.items_count) return void toast.warning('Adicione peças ao pedido');
    if (status === 'aguardando_pagamento' && !min.ok) return void toast.warning('Pedido mínimo não atingido');
    if (overLimit && !approval.by) return setApproval({ open: true });
    start(async () => {
      const r = await saveOrder({
        id: orderId,
        channel: 'whatsapp',
        customer_id: customer.id,
        origin,
        discount_cents: totals.discount_cents,
        shipping_cents: shippingCents,
        shipping_type: shippingType || null,
        notes: notes || null,
        status,
        items: Object.entries(qty)
          .filter(([, q]) => q > 0)
          .map(([variant_id, q]) => ({ variant_id, qty: q })),
        manager_approved_by: approval.by ?? null,
      });
      if (!r.ok) return void toast.error('Não foi possível salvar', r.error);
      setOrderId(r.data);
      if (status === 'rascunho') {
        toast.success('Rascunho salvo', 'O estoque fica reservado para esta cliente.');
        router.refresh();
        return;
      }
      const share = await getOrderShare(r.data!);
      setSaved(share as unknown as ShareData);
    });
  };

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
        <Card title="Cliente">
          {customer ? (
            <div className="flex items-center justify-between gap-3 rounded-md border border-line-subtle bg-sunken p-3">
              <div className="min-w-0">
                <div className="truncate font-ui font-semibold">{customer.trade_name || customer.name}</div>
                <div className="type-caption text-fg-muted">
                  {customer.name} · {formatPhoneBR(customer.whatsapp)} · {customer.city}/{customer.state}
                </div>
              </div>
              <Button size="sm" variant="ghost" iconLeft={X} onClick={() => setCustomer(null)}>
                Trocar
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <SearchInput
                  containerClassName="flex-1"
                  value={cTerm}
                  onChange={(e) => setCTerm(e.target.value)}
                  placeholder="Nome, loja, WhatsApp ou CNPJ"
                />
                <Button variant="secondary" iconLeft={UserPlus} onClick={() => setNewCustomer(true)}>
                  Nova
                </Button>
              </div>
              <ul className="flex flex-col">
                {cResults.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomer(c);
                        if (c.origin === 'meta_ads' || c.origin === 'click_to_whatsapp') setOrigin(c.origin);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border-0 bg-transparent px-2 py-2 text-left hover:bg-neutral-50"
                    >
                      <span className="min-w-0 truncate text-sm">
                        <b className="font-semibold">{c.trade_name || c.name}</b>{' '}
                        <span className="text-fg-muted">
                          · {c.city}/{c.state}
                        </span>
                      </span>
                      <span className="type-caption flex-none text-fg-muted">
                        {formatPhoneBR(c.whatsapp)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-3 max-w-xs">
            <NativeSelect
              size="sm"
              label="Origem do pedido"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              options={['click_to_whatsapp', 'meta_ads', 'organico', 'indicacao', 'recompra'].map((o) => ({
                value: o,
                label: ORIGIN_LABELS[o]!,
              }))}
            />
          </div>
        </Card>

        <Card
          title="Produtos"
          subtitle="Busque por REF ou nome e preencha a grade. Só aparece o que está disponível."
        >
          <SearchInput
            value={pTerm}
            onChange={(e) => setPTerm(e.target.value)}
            placeholder="Buscar REF ou nome"
            shortcut={['F2']}
          />
          {pTerm && (
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {pResults.map((p) => {
                const avail = p.product_variants.reduce(
                  (s, v) =>
                    s + ((v.stock_balances as unknown as { available: number } | null)?.available ?? 0),
                  0,
                );
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => addProduct(p)}
                    className="flex cursor-pointer items-center gap-3 rounded-md border border-line-subtle bg-card p-2 text-left hover:border-line-strong"
                  >
                    <div className="size-12 flex-none overflow-hidden rounded-sm bg-neutral-100">
                      {p.cover_image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.cover_image_url} alt="" className="size-full object-cover" />
                      ) : (
                        <div className="flex size-full items-center justify-center text-fg-subtle">
                          <Shirt size={20} />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">
                        <span className="font-mono text-xs font-normal text-fg-muted">{p.ref}</span> {p.name}
                      </div>
                      <div className="type-caption text-fg-muted">
                        {formatBRL(p.wholesale_price_cents)} · {avail} disp.
                      </div>
                    </div>
                    <Plus size={18} className="text-fg-muted" />
                  </button>
                );
              })}
            </div>
          )}
          <div className="mt-4 flex flex-col gap-4">
            {priced.map(({ product: p, qty: q, total, grids: g }) => (
              <div key={p.id} className="rounded-lg border border-line-subtle p-3">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-xs text-fg-muted">{p.ref}</span>{' '}
                    <span className="font-ui font-semibold">{p.name}</span>
                    <div className="type-caption text-fg-muted">
                      {formatBRL(p.wholesale_price_cents)} / peça
                      {p.closed_grid_discount_bps > 0 &&
                        ` · grade fechada −${p.closed_grid_discount_bps / 100}%`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {g > 0 && (
                      <Badge tone="brand" size="sm" dot={false}>
                        {g} pç em grade fechada
                      </Badge>
                    )}
                    <span className="font-mono text-sm font-semibold">
                      {q} pç · {formatBRL(total)}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      iconLeft={Trash2}
                      aria-label="Remover produto"
                      onClick={() => removeProduct(p)}
                    />
                  </div>
                </div>
                <GridMatrix
                  limitByStock
                  variants={p.product_variants.map((v) => ({
                    id: v.id,
                    color: v.color,
                    size: v.size,
                    active: v.active,
                    available:
                      ((v.stock_balances as unknown as { available: number } | null)?.available ?? 0) +
                      (initial?.qty[v.id] ?? 0),
                  }))}
                  value={qty}
                  onChange={setQty}
                />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-20 lg:h-fit">
        <Card title="Resumo">
          <div className="flex flex-col gap-3">
            <div
              className={cn(
                'rounded-md p-3',
                min.ok ? 'bg-[var(--status-success-bg)]' : 'bg-[var(--status-warning-bg)]',
              )}
            >
              <div
                className={cn(
                  'flex items-center gap-2 font-ui text-sm font-semibold',
                  min.ok ? 'text-positive' : 'text-amber-700',
                )}
              >
                {min.ok ? <CircleCheck size={16} /> : <CircleAlert size={16} />}
                {min.ok
                  ? 'Pedido mínimo atingido'
                  : `Faltam ${min.missingPieces ? `${min.missingPieces} peças` : ''}${min.missingPieces && min.missingValueCents && minRule.mode === 'all' ? ' e ' : ''}${minRule.mode === 'all' || !minRule.min_pieces ? (min.missingValueCents ? formatBRL(min.missingValueCents) : '') : ''}`}
              </div>
              {minRule.min_pieces > 0 && (
                <ProgressBar
                  className="mt-2"
                  value={Math.min(100, minProgress)}
                  variant={min.ok ? 'success' : 'warning'}
                  height={6}
                />
              )}
            </div>
            <dl className="flex flex-col gap-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-fg-muted">Peças</dt>
                <dd className="font-mono font-semibold">{totals.items_count}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-fg-muted">Subtotal</dt>
                <dd className="font-mono">{formatBRL(totals.subtotal_cents)}</dd>
              </div>
            </dl>
            <div className="flex items-end gap-2">
              <Input
                containerClassName="flex-1"
                size="sm"
                label="Desconto"
                prefix={discountMode === 'valor' ? 'R$' : undefined}
                suffix={discountMode === 'pct' ? '%' : undefined}
                value={discount}
                onChange={(e) => {
                  setDiscount(e.target.value);
                  setApproval({ open: false });
                }}
                inputMode="decimal"
              />
              <NativeSelect
                size="sm"
                aria-label="Tipo de desconto"
                value={discountMode}
                onChange={(e) => setDiscountMode(e.target.value as 'valor' | 'pct')}
                options={[
                  { value: 'valor', label: 'R$' },
                  { value: 'pct', label: '%' },
                ]}
              />
            </div>
            {overLimit && (
              <p
                className={cn(
                  'flex items-center gap-1.5 type-caption',
                  approval.by ? 'text-positive' : 'text-amber-700',
                )}
              >
                <ShieldCheck size={14} />
                {approval.by
                  ? 'Desconto aprovado pelo gerente'
                  : `Acima do seu limite (${discountLimitBps / 100}%). Precisa de aprovação.`}
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <NativeSelect
                size="sm"
                label="Frete"
                value={shippingType}
                onChange={(e) => setShippingType(e.target.value)}
                placeholder="A definir"
                options={shippingTypes.map((s) => ({ value: s, label: SHIPPING_LABELS[s] ?? s }))}
              />
              <Input
                size="sm"
                label="Valor do frete"
                prefix="R$"
                value={shipping}
                onChange={(e) => setShipping(e.target.value)}
                inputMode="decimal"
              />
            </div>
            <Textarea
              rows={2}
              label="Observações"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: separar com etiqueta da loja"
            />
            <div className="flex items-baseline justify-between border-t border-line-subtle pt-3">
              <span className="font-ui text-md font-semibold">Total</span>
              <span className="font-display text-2xl font-medium tracking-tight">
                {formatBRL(totals.total_cents)}
              </span>
            </div>
            <Button
              size="lg"
              fullWidth
              iconLeft={Send}
              loading={pending}
              disabled={!customer || !totals.items_count}
              onClick={() => submit('aguardando_pagamento')}
            >
              Enviar para pagamento
            </Button>
            <Button
              variant="secondary"
              fullWidth
              iconLeft={Save}
              disabled={pending || !customer || !totals.items_count}
              onClick={() => submit('rascunho')}
            >
              Salvar rascunho
            </Button>
          </div>
        </Card>
      </div>

      <Dialog
        open={newCustomer}
        onClose={() => setNewCustomer(false)}
        title="Nova cliente"
        description="Cadastro rápido do lojista."
        size="lg"
      >
        <CustomerQuickForm
          onSaved={(c) => {
            setCustomer(c as Customer);
            setNewCustomer(false);
          }}
        />
      </Dialog>

      <Dialog
        open={approval.open}
        onClose={() => setApproval({ open: false })}
        icon={ShieldCheck}
        title="Aprovação do gerente"
        description={`Desconto de ${formatBRL(totals.discount_cents)} acima do limite. O gerente informa e-mail e senha aqui.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setApproval({ open: false })}>
              Cancelar
            </Button>
            <Button
              loading={pending}
              onClick={() =>
                start(async () => {
                  const r = await verifyManager(mgr.email, mgr.password);
                  if (!r.ok) return void toast.error(r.error);
                  setApproval({ open: false, by: r.data });
                  setMgr({ email: '', password: '' });
                  toast.success('Desconto aprovado');
                })
              }
            >
              Aprovar
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Input
            label="E-mail do gerente"
            type="email"
            value={mgr.email}
            onChange={(e) => setMgr({ ...mgr, email: e.target.value })}
            autoComplete="off"
          />
          <Input
            label="Senha"
            type="password"
            value={mgr.password}
            onChange={(e) => setMgr({ ...mgr, password: e.target.value })}
            autoComplete="new-password"
          />
        </div>
      </Dialog>

      <Dialog
        open={!!saved}
        onClose={() => router.push(backHref)}
        icon={CircleCheck}
        title={`Pedido ${saved?.code ?? ''} enviado para pagamento`}
        description="O estoque está reservado. Envie o resumo para a cliente."
      >
        {saved && (
          <div className="flex flex-col gap-4">
            <ShareButtons data={saved} siteUrl={siteUrl} paymentHint={paymentHint} size="lg" />
            <ButtonLink
              href={
                orderId
                  ? `${backHref.startsWith('/vendedora') ? '/vendedora/pedidos' : '/pedidos'}/${orderId}`
                  : backHref
              }
              variant="ghost"
            >
              Ver pedido
            </ButtonLink>
          </div>
        )}
      </Dialog>
    </div>
  );
}
