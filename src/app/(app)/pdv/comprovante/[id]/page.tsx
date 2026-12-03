import { notFound } from 'next/navigation';
import { requireProfile } from '@/lib/auth';
import { loadOrderDetail } from '@/lib/order-detail';
import { createClient } from '@/lib/supabase/server';
import { formatBRL } from '@/lib/money';
import { formatDateTimeBR } from '@/lib/dates';
import { PAYMENT_LABELS } from '@/lib/labels';
import { formatDocument } from '@/lib/doc';
import { getFiscalProvider } from '@/lib/fiscal';
import { AutoPrint } from './auto-print';

export const metadata = { title: 'Comprovante' };

export default async function Receipt({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ imprimir?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const profile = await requireProfile();
  const order = await loadOrderDetail(id);
  if (!order) notFound();
  const supabase = await createClient();
  const { data: store } = await supabase
    .from('stores')
    .select('name, legal_name, document, phone, address')
    .eq('id', profile.store_id)
    .single();
  const c = order.customers as unknown as {
    name: string;
    trade_name: string | null;
    document: string | null;
  } | null;
  const payments = (order.payments ?? []).filter((p) => p.status === 'confirmado');
  const fiscal = getFiscalProvider();
  return (
    <div className="receipt mx-auto w-[80mm] bg-card p-3 font-mono text-xs leading-snug text-fg print:p-0">
      <style>{`@page { size: 80mm auto; margin: 3mm; } @media print { body { background: white; } header, nav, aside { display: none !important; } main { padding: 0 !important; } .receipt { width: 74mm; } }`}</style>
      {sp.imprimir && <AutoPrint />}
      <div className="text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/agata-logo-navy.svg" alt="Agata Jeans Wear" className="mx-auto h-12" />
        <div className="mt-1 font-semibold">{store?.legal_name || store?.name}</div>
        {store?.document && <div>CNPJ {formatDocument(store.document)}</div>}
        {store?.phone && <div>{store.phone}</div>}
      </div>
      <div className="my-2 border-t border-dashed border-neutral-400" />
      <div className="text-center font-semibold">COMPROVANTE DE VENDA</div>
      <div className="text-center">{fiscal.name.toUpperCase()} — SEM VALOR FISCAL</div>
      <div className="mt-1 flex justify-between">
        <span>Venda {order.code}</span>
        <span>{formatDateTimeBR(order.paid_at ?? order.created_at)}</span>
      </div>
      {c && (
        <div>
          Cliente: {c.trade_name || c.name}
          {c.document ? ` · ${formatDocument(c.document)}` : ''}
        </div>
      )}
      <div className="my-2 border-t border-dashed border-neutral-400" />
      {(order.order_items ?? []).map((i) => (
        <div key={i.id} className="mb-1">
          <div>
            {i.ref} {i.name}
          </div>
          <div className="flex justify-between">
            <span>
              {i.color} {i.size} · {i.qty} x {formatBRL(i.unit_price_cents)}
            </span>
            <span>{formatBRL(i.total_cents)}</span>
          </div>
        </div>
      ))}
      <div className="my-2 border-t border-dashed border-neutral-400" />
      <div className="flex justify-between">
        <span>Peças</span>
        <span>{order.items_count}</span>
      </div>
      <div className="flex justify-between">
        <span>Subtotal</span>
        <span>{formatBRL(order.subtotal_cents)}</span>
      </div>
      {Number(order.discount_cents) > 0 && (
        <div className="flex justify-between">
          <span>Desconto</span>
          <span>-{formatBRL(order.discount_cents)}</span>
        </div>
      )}
      <div className="flex justify-between text-sm font-semibold">
        <span>TOTAL</span>
        <span>{formatBRL(order.total_cents)}</span>
      </div>
      <div className="my-2 border-t border-dashed border-neutral-400" />
      {payments.map((p) => (
        <div key={p.id} className="flex justify-between">
          <span>
            {PAYMENT_LABELS[p.method] ?? p.method}
            {p.installments > 1 ? ` ${p.installments}x` : ''}
          </span>
          <span>{formatBRL(p.amount_cents)}</span>
        </div>
      ))}
      {payments.some((p) => Number(p.change_cents) > 0) && (
        <div className="flex justify-between">
          <span>Troco</span>
          <span>{formatBRL(payments.reduce((s, p) => s + Number(p.change_cents), 0))}</span>
        </div>
      )}
      <div className="my-2 border-t border-dashed border-neutral-400" />
      <div className="text-center">Trocas em até 30 dias com este comprovante e etiqueta.</div>
      <div className="text-center">Obrigada pela preferência!</div>
      <div className="no-print mt-4 text-center font-body">
        <AutoPrint button />
      </div>
    </div>
  );
}
