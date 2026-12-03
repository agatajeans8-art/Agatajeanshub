'use client';

import {
  Banknote,
  CreditCard,
  Minus,
  Plus,
  QrCode,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Trash2,
  User,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Dialog,
  Input,
  Kbd,
  NativeSelect,
  SearchInput,
  useToast,
} from '@/components/ui';
import { GridMatrix } from '@/components/catalog/grid-matrix';
import { Scanner, type ScannerHandle } from '@/components/catalog/scanner';
import { CustomerQuickForm } from '@/components/orders/customer-quick-form';
import { searchCustomers } from '@/app/(app)/clientes/actions';
import { findVariantByCode, searchProducts } from '@/app/(app)/produtos/actions';
import { verifyManager } from '@/app/(app)/pedidos/actions';
import { priceRefLines, type CartLine } from '@/lib/orders';
import { formatBRL, parseBRL } from '@/lib/money';
import { formatTimeBR } from '@/lib/dates';
import { PAYMENT_LABELS } from '@/lib/labels';
import { pdvSale } from './actions';

type Product = Awaited<ReturnType<typeof searchProducts>>[number];
type Customer = Awaited<ReturnType<typeof searchCustomers>>[number];

interface CartItem {
  variant_id: string;
  product_id: string;
  ref: string;
  name: string;
  color: string;
  size: string;
  sku: string;
  qty: number;
  available: number;
}
interface ProductInfo {
  wholesale_price_cents: number;
  closed_grid_discount_bps: number;
  grid_id: string | null;
  tiers: { min_qty: number; price_cents: number }[];
}

const METHOD_ICON: Record<string, typeof Wallet> = {
  pix: QrCode,
  cartao_credito: CreditCard,
  cartao_debito: CreditCard,
  dinheiro: Banknote,
  link: Wallet,
  boleto: Receipt,
  credito_troca: RotateCcw,
};

export function PdvScreen({
  session,
  grids,
  paymentMethods,
  discountLimitBps,
  sellers,
  initialCredit,
}: {
  session: { id: string; opened_at: string; opening_cents: number };
  grids: Record<string, string[]>;
  paymentMethods: string[];
  discountLimitBps: number;
  sellers: { id: string; full_name: string }[];
  initialCredit: { cents: number; ref: string } | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const scanner = useRef<ScannerHandle>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [pending, start] = useTransition();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [info, setInfo] = useState<Record<string, ProductInfo>>({});
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [gridProduct, setGridProduct] = useState<Product | null>(null);
  const [gridQty, setGridQty] = useState<Record<string, number>>({});
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [custOpen, setCustOpen] = useState(false);
  const [custTerm, setCustTerm] = useState('');
  const [custResults, setCustResults] = useState<Customer[]>([]);
  const [newCust, setNewCust] = useState(false);
  const [seller, setSeller] = useState('');
  const [discount, setDiscount] = useState('');
  const [approvedBy, setApprovedBy] = useState<string | null>(null);
  const [mgrOpen, setMgrOpen] = useState(false);
  const [mgr, setMgr] = useState({ email: '', password: '' });
  const [payOpen, setPayOpen] = useState(false);
  const [payments, setPayments] = useState<{ method: string; amount: string; installments: string }[]>([]);
  const [done, setDone] = useState<{ id: string; change: number } | null>(null);

  // ---- precificação ----
  const lines = useMemo(() => {
    const byProduct = new Map<string, CartItem[]>();
    cart.forEach((c) => byProduct.set(c.product_id, [...(byProduct.get(c.product_id) ?? []), c]));
    const out: (CartItem & { unit: number; total: number; grid: number })[] = [];
    for (const [pid, items] of byProduct) {
      const pi = info[pid];
      if (!pi) continue;
      const priced = priceRefLines(
        {
          wholesale_price_cents: pi.wholesale_price_cents,
          closed_grid_discount_bps: pi.closed_grid_discount_bps,
          grid_sizes: grids[pi.grid_id ?? ''] ?? [],
          tiers: pi.tiers,
        },
        items.map((i): CartLine => ({
          product_id: pid,
          variant_id: i.variant_id,
          color: i.color,
          size: i.size,
          qty: i.qty,
        })),
      );
      priced.forEach((p) => {
        const c = items.find((i) => i.variant_id === p.variant_id)!;
        out.push({ ...c, unit: p.unit_price_cents, total: p.total_cents, grid: p.closed_grid_qty });
      });
    }
    return out;
  }, [cart, info, grids]);
  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const pieces = lines.reduce((s, l) => s + l.qty, 0);
  const discountCents = Math.min(
    subtotal,
    discount.trim().endsWith('%')
      ? Math.round((subtotal * (Number(discount.replace('%', '').replace(',', '.')) || 0)) / 100)
      : (parseBRL(discount) ?? 0),
  );
  const total = subtotal - discountCents;
  const overLimit = subtotal > 0 && discountCents * 10000 > subtotal * discountLimitBps;
  const paid = payments.reduce((s, p) => s + (parseBRL(p.amount) ?? 0), 0);
  const cashPaid = payments
    .filter((p) => p.method === 'dinheiro')
    .reduce((s, p) => s + (parseBRL(p.amount) ?? 0), 0);
  const change = Math.max(0, paid - total);
  const missing = Math.max(0, total - paid);
  const changeOk = change === 0 || change <= cashPaid;

  // ---- adicionar ----
  const remember = (p: {
    id: string;
    wholesale_price_cents: number;
    closed_grid_discount_bps: number;
    grid_id: string | null;
    product_price_tiers?: unknown;
  }) =>
    setInfo((x) => ({
      ...x,
      [p.id]: {
        wholesale_price_cents: p.wholesale_price_cents,
        closed_grid_discount_bps: p.closed_grid_discount_bps,
        grid_id: p.grid_id,
        tiers: (p.product_price_tiers ?? []) as ProductInfo['tiers'],
      },
    }));

  const addVariant = (it: Omit<CartItem, 'qty'>, qty = 1) => {
    setCart((c) => {
      const cur = c.find((x) => x.variant_id === it.variant_id);
      const next = (cur?.qty ?? 0) + qty;
      if (next > it.available) {
        toast.warning('Sem estoque suficiente', `${it.sku}: ${it.available} disponível`);
        return c;
      }
      return cur
        ? c.map((x) => (x.variant_id === it.variant_id ? { ...x, qty: next } : x))
        : [...c, { ...it, qty }];
    });
  };

  const onScan = useCallback(async (code: string) => {
    const v = await findVariantByCode(code);
    if (!v) return void toast.error('Código não encontrado', code);
    const p = v.products as unknown as {
      ref: string;
      name: string;
      wholesale_price_cents: number;
      closed_grid_discount_bps: number;
      grid_id: string | null;
    };
    remember({ id: v.product_id, ...p });
    addVariant({
      variant_id: v.id,
      product_id: v.product_id,
      ref: p.ref,
      name: p.name,
      color: v.color,
      size: v.size,
      sku: v.sku,
      available: (v.stock_balances as unknown as { available: number } | null)?.available ?? 0,
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (term.length < 2) return;
    const t = setTimeout(() => start(async () => setResults(await searchProducts(term, 8))), 200);
    return () => clearTimeout(t);
  }, [term]);
  useEffect(() => {
    if (!custOpen) return;
    const t = setTimeout(() => start(async () => setCustResults(await searchCustomers(custTerm, 8))), 200);
    return () => clearTimeout(t);
  }, [custTerm, custOpen]);

  const openPayment = useCallback(() => {
    if (!pieces) return void toast.warning('Carrinho vazio');
    if (overLimit && !approvedBy) return setMgrOpen(true);
    setPayments(
      initialCredit?.cents
        ? [
            {
              method: 'credito_troca',
              amount: (Math.min(initialCredit.cents, total) / 100).toFixed(2).replace('.', ','),
              installments: '1',
            },
          ]
        : [],
    );
    setPayOpen(true);
  }, [pieces, overLimit, approvedBy, initialCredit, total]); // eslint-disable-line react-hooks/exhaustive-deps

  const reset = () => {
    setCart([]);
    setCustomer(null);
    setDiscount('');
    setApprovedBy(null);
    setPayments([]);
    setSeller('');
    scanner.current?.focus();
  };

  // ---- atalhos ----
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'F4') {
        e.preventDefault();
        setCustOpen(true);
      } else if (e.key === 'F8') {
        e.preventDefault();
        openPayment();
      } else if (e.key === 'Escape' && !payOpen && !custOpen && !gridProduct && !mgrOpen && cart.length) {
        if (confirm('Cancelar a venda atual?')) reset();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [openPayment, payOpen, custOpen, gridProduct, mgrOpen, cart.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const addPaymentMethod = (method: string) => {
    const amt = method === 'dinheiro' ? missing : missing;
    setPayments((p) => [
      ...p,
      { method, amount: (amt / 100).toFixed(2).replace('.', ','), installments: '1' },
    ]);
  };

  const finish = () =>
    start(async () => {
      if (missing > 0) return void toast.warning(`Faltam ${formatBRL(missing)}`);
      if (!changeOk) return void toast.warning('Troco só pode sair do dinheiro');
      // troco desconta do pagamento em dinheiro
      let changeLeft = change;
      const pays = payments
        .map((p) => {
          const amount = parseBRL(p.amount) ?? 0;
          let ch = 0;
          if (p.method === 'dinheiro' && changeLeft > 0) {
            ch = Math.min(changeLeft, amount);
            changeLeft -= ch;
          }
          return {
            method: p.method,
            amount_cents: amount,
            change_cents: ch,
            installments: Number(p.installments) || 1,
          };
        })
        .filter((p) => p.amount_cents > 0);
      const r = await pdvSale({
        customer_id: customer?.id ?? null,
        seller_id: seller || null,
        items: cart.map((c) => ({ variant_id: c.variant_id, qty: c.qty })),
        discount_cents: discountCents,
        manager_approved_by: approvedBy,
        payments: pays,
      });
      if (!r.ok) return void toast.error('Venda não concluída', r.error);
      setPayOpen(false);
      setDone({ id: r.data!, change });
      reset();
      if (initialCredit) router.replace('/pdv');
    });

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-3">
        <Card padded={false} className="p-4">
          <div className="flex flex-col gap-3">
            <Scanner
              ref={scanner}
              onScan={onScan}
              placeholder="Bipe o código ou digite o SKU e tecle Enter"
            />
            <div className="flex items-center gap-2">
              <SearchInput
                ref={searchRef}
                containerClassName="flex-1"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Buscar por REF ou nome"
                shortcut={['F2']}
              />
            </div>
            {term.length >= 2 && (
              <div className="grid gap-2 sm:grid-cols-2">
                {results.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      remember(p);
                      setGridProduct(p);
                      setGridQty({});
                      setTerm('');
                    }}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-md border border-line-subtle bg-card p-2.5 text-left hover:border-line-strong"
                  >
                    <span className="min-w-0 truncate text-sm">
                      <span className="font-mono text-xs text-fg-muted">{p.ref}</span>{' '}
                      <b className="font-semibold">{p.name}</b>
                    </span>
                    <span className="font-mono text-sm">{formatBRL(p.wholesale_price_cents)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card
          title="Carrinho"
          subtitle={`${pieces} peças`}
          padded={false}
          bodyClassName="px-4 pb-4"
          action={
            cart.length > 0 && (
              <Button
                size="sm"
                variant="ghost"
                iconLeft={X}
                onClick={() => confirm('Cancelar a venda atual?') && reset()}
              >
                Cancelar <Kbd className="ml-1">Esc</Kbd>
              </Button>
            )
          }
        >
          {lines.length === 0 ? (
            <p className="py-10 text-center type-caption text-fg-muted">Bipe uma peça para começar.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-[var(--border-subtle)]">
              {lines.map((l) => (
                <li key={l.variant_id} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">
                      {l.ref} {l.name}
                    </div>
                    <div className="type-caption text-fg-muted">
                      {l.color} · {l.size} · <span className="font-mono">{l.sku}</span>
                      {l.grid > 0 && (
                        <Badge tone="brand" size="sm" dot={false} className="ml-2">
                          grade
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Menos"
                      onClick={() =>
                        setCart((c) =>
                          c.flatMap((x) =>
                            x.variant_id === l.variant_id
                              ? x.qty > 1
                                ? [{ ...x, qty: x.qty - 1 }]
                                : []
                              : [x],
                          ),
                        )
                      }
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-pill border border-line bg-card"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-8 text-center font-mono font-semibold">{l.qty}</span>
                    <button
                      type="button"
                      aria-label="Mais"
                      onClick={() => addVariant(l, 1)}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-pill border border-line bg-card"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <div className="w-24 text-right">
                    <div className="font-mono text-sm font-semibold">{formatBRL(l.total)}</div>
                    <div className="type-caption text-fg-muted">{formatBRL(l.unit)} un.</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remover"
                    onClick={() => setCart((c) => c.filter((x) => x.variant_id !== l.variant_id))}
                    className="cursor-pointer border-0 bg-transparent p-1 text-fg-muted"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="flex flex-col gap-4 lg:col-span-2 lg:sticky lg:top-20 lg:h-fit">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-line-subtle bg-card px-4 py-3">
          <span className="type-caption text-fg-muted">
            Caixa aberto às {formatTimeBR(session.opened_at)}
          </span>
          <div className="flex gap-2">
            <ButtonLink href="/pdv/trocas" size="sm" variant="ghost" iconLeft={RotateCcw}>
              Trocas
            </ButtonLink>
            <ButtonLink href="/pdv/caixa" size="sm" variant="secondary">
              Caixa
            </ButtonLink>
          </div>
        </div>
        <Card>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setCustOpen(true)}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-md border border-dashed border-line-strong bg-transparent p-3 text-left hover:bg-neutral-25"
            >
              <span className="flex items-center gap-2 text-sm">
                <User size={16} className="text-fg-muted" />
                {customer ? (
                  <b className="font-semibold">{customer.trade_name || customer.name}</b>
                ) : (
                  <span className="text-fg-muted">Vincular cliente (opcional)</span>
                )}
              </span>
              <Kbd>F4</Kbd>
            </button>
            {sellers.length > 0 && (
              <NativeSelect
                size="sm"
                label="Vendedora (comissão)"
                value={seller}
                onChange={(e) => setSeller(e.target.value)}
                placeholder="Venda do balcão"
                options={sellers.map((s) => ({ value: s.id, label: s.full_name }))}
              />
            )}
            <Input
              size="sm"
              label="Desconto"
              value={discount}
              onChange={(e) => {
                setDiscount(e.target.value);
                setApprovedBy(null);
              }}
              placeholder="Ex.: 10,00 ou 5%"
              hint={
                overLimit
                  ? approvedBy
                    ? 'Aprovado pelo gerente'
                    : `Acima do limite de ${discountLimitBps / 100}% — pede senha do gerente`
                  : undefined
              }
            />
            {initialCredit && initialCredit.cents > 0 && (
              <Badge tone="info" dot={false}>
                Crédito de troca {initialCredit.ref}: {formatBRL(initialCredit.cents)}
              </Badge>
            )}
            <dl className="flex flex-col gap-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-fg-muted">Subtotal</dt>
                <dd className="font-mono">{formatBRL(subtotal)}</dd>
              </div>
              {discountCents > 0 && (
                <div className="flex justify-between">
                  <dt className="text-fg-muted">Desconto</dt>
                  <dd className="font-mono">−{formatBRL(discountCents)}</dd>
                </div>
              )}
            </dl>
            <div className="hero-surface flex items-baseline justify-between rounded-lg p-4">
              <span className="font-ui font-medium">Total</span>
              <span className="font-display text-4xl font-medium tracking-tight">{formatBRL(total)}</span>
            </div>
            <Button size="lg" fullWidth onClick={openPayment} disabled={!pieces}>
              Receber pagamento <Kbd className="ml-2 border-transparent bg-navy-700 text-fg-inverse">F8</Kbd>
            </Button>
          </div>
        </Card>
      </div>

      {/* grade rápida */}
      <Dialog
        open={!!gridProduct}
        onClose={() => setGridProduct(null)}
        title={gridProduct ? `${gridProduct.ref} · ${gridProduct.name}` : ''}
        description="Grade rápida: informe as quantidades."
        size="xl"
      >
        {gridProduct && (
          <div className="flex flex-col gap-4">
            <GridMatrix
              limitByStock
              variants={gridProduct.product_variants.map((v) => ({
                id: v.id,
                color: v.color,
                size: v.size,
                active: v.active,
                available:
                  ((v.stock_balances as unknown as { available: number } | null)?.available ?? 0) -
                  (cart.find((c) => c.variant_id === v.id)?.qty ?? 0),
              }))}
              value={gridQty}
              onChange={setGridQty}
            />
            <div className="flex justify-end">
              <Button
                onClick={() => {
                  for (const v of gridProduct.product_variants) {
                    const q = gridQty[v.id] ?? 0;
                    if (q > 0)
                      addVariant(
                        {
                          variant_id: v.id,
                          product_id: gridProduct.id,
                          ref: gridProduct.ref,
                          name: gridProduct.name,
                          color: v.color,
                          size: v.size,
                          sku: v.sku,
                          available:
                            (v.stock_balances as unknown as { available: number } | null)?.available ?? 0,
                        },
                        q,
                      );
                  }
                  setGridProduct(null);
                  scanner.current?.focus();
                }}
              >
                Adicionar ao carrinho
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      {/* cliente */}
      <Dialog
        open={custOpen}
        onClose={() => {
          setCustOpen(false);
          setNewCust(false);
        }}
        title="Cliente"
        size="lg"
      >
        {newCust ? (
          <CustomerQuickForm
            onSaved={(c) => {
              setCustomer(c as Customer);
              setCustOpen(false);
              setNewCust(false);
            }}
          />
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <SearchInput
                autoFocus
                containerClassName="flex-1"
                value={custTerm}
                onChange={(e) => setCustTerm(e.target.value)}
                placeholder="Nome, WhatsApp ou CNPJ"
              />
              <Button variant="secondary" iconLeft={UserPlus} onClick={() => setNewCust(true)}>
                Cadastro rápido
              </Button>
            </div>
            <ul className="flex flex-col">
              {custResults.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomer(c);
                      setCustOpen(false);
                    }}
                    className="w-full cursor-pointer rounded-md border-0 bg-transparent px-2 py-2 text-left text-sm hover:bg-neutral-50"
                  >
                    <b className="font-semibold">{c.trade_name || c.name}</b>{' '}
                    <span className="text-fg-muted">
                      · {c.city}/{c.state}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {customer && (
              <Button
                variant="ghost"
                onClick={() => {
                  setCustomer(null);
                  setCustOpen(false);
                }}
              >
                Remover cliente da venda
              </Button>
            )}
          </div>
        )}
      </Dialog>

      {/* aprovação gerente */}
      <Dialog
        open={mgrOpen}
        onClose={() => setMgrOpen(false)}
        icon={ShieldCheck}
        title="Senha do gerente"
        description={`Desconto de ${formatBRL(discountCents)} acima do limite.`}
        footer={
          <Button
            loading={pending}
            onClick={() =>
              start(async () => {
                const r = await verifyManager(mgr.email, mgr.password);
                if (!r.ok) return void toast.error(r.error);
                setApprovedBy(r.data!);
                setMgrOpen(false);
                setMgr({ email: '', password: '' });
                toast.success('Desconto aprovado');
              })
            }
          >
            Aprovar
          </Button>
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

      {/* pagamento */}
      <Dialog
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title={`Receber ${formatBRL(total)}`}
        description="Combine quantas formas de pagamento precisar."
        size="lg"
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {[...paymentMethods, ...(initialCredit ? ['credito_troca'] : [])].map((m) => {
              const I = METHOD_ICON[m] ?? Wallet;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => addPaymentMethod(m)}
                  className="flex cursor-pointer flex-col items-center gap-1.5 rounded-md border border-line-subtle bg-card p-3 font-ui text-xs font-semibold hover:border-navy-800"
                >
                  <I size={20} strokeWidth={1.75} /> {PAYMENT_LABELS[m] ?? m}
                </button>
              );
            })}
          </div>
          <ul className="flex flex-col gap-2">
            {payments.map((p, i) => (
              <li key={i} className="flex items-end gap-2">
                <span className="flex h-10 w-40 flex-none items-center text-sm font-semibold">
                  {PAYMENT_LABELS[p.method]}
                </span>
                <Input
                  size="md"
                  containerClassName="flex-1"
                  prefix="R$"
                  value={p.amount}
                  onChange={(e) =>
                    setPayments((x) => x.map((y, j) => (j === i ? { ...y, amount: e.target.value } : y)))
                  }
                  inputMode="decimal"
                  autoFocus={i === payments.length - 1}
                />
                {p.method === 'cartao_credito' && (
                  <Input
                    containerClassName="w-20"
                    suffix="x"
                    value={p.installments}
                    onChange={(e) =>
                      setPayments((x) =>
                        x.map((y, j) => (j === i ? { ...y, installments: e.target.value } : y)),
                      )
                    }
                    inputMode="numeric"
                  />
                )}
                <Button
                  variant="ghost"
                  iconLeft={Trash2}
                  aria-label="Remover"
                  onClick={() => setPayments((x) => x.filter((_, j) => j !== i))}
                />
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-3 gap-2 rounded-md bg-sunken p-3 text-center">
            <div>
              <div className="type-caption text-fg-muted">Recebido</div>
              <div className="font-mono font-semibold">{formatBRL(paid)}</div>
            </div>
            <div>
              <div className="type-caption text-fg-muted">Falta</div>
              <div className={`font-mono font-semibold ${missing ? 'text-negative' : ''}`}>
                {formatBRL(missing)}
              </div>
            </div>
            <div>
              <div className="type-caption text-fg-muted">Troco</div>
              <div className={`font-mono font-semibold ${change ? 'text-positive' : ''}`}>
                {formatBRL(change)}
              </div>
            </div>
          </div>
          {!changeOk && (
            <p className="type-caption text-negative">O troco é maior que o valor recebido em dinheiro.</p>
          )}
          <Button
            size="lg"
            variant="success"
            loading={pending}
            disabled={missing > 0 || !changeOk}
            onClick={finish}
          >
            Finalizar venda
          </Button>
        </div>
      </Dialog>

      {/* venda concluída */}
      <Dialog
        open={!!done}
        onClose={() => {
          setDone(null);
          scanner.current?.focus();
        }}
        icon={Receipt}
        title="Venda concluída"
        description={done?.change ? `Troco: ${formatBRL(done.change)}` : 'Pagamento conferido.'}
      >
        {done && (
          <div className="flex flex-wrap gap-2">
            <ButtonLink href={`/pdv/comprovante/${done.id}?imprimir=1`} target="_blank" iconLeft={Receipt}>
              Imprimir comprovante
            </ButtonLink>
            <Button
              variant="secondary"
              onClick={() => {
                setDone(null);
                scanner.current?.focus();
              }}
            >
              Nova venda
            </Button>
            <Link href={`/pedidos/${done.id}`} className="self-center type-caption">
              Ver venda
            </Link>
          </div>
        )}
      </Dialog>
    </div>
  );
}
