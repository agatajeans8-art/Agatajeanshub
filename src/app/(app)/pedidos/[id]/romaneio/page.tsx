import { notFound } from 'next/navigation';
import { requireProfile } from '@/lib/auth';
import { loadOrderDetail } from '@/lib/order-detail';
import { createClient } from '@/lib/supabase/server';
import { formatBRL } from '@/lib/money';
import { formatDateTimeBR } from '@/lib/dates';
import { SHIPPING_LABELS } from '@/lib/labels';
import { formatPhoneBR } from '@/lib/whatsapp';
import { formatDocument } from '@/lib/doc';
import { compareSizes } from '@/lib/sku';
import { PrintButton } from '@/components/shell/print-button';

export const metadata = { title: 'Romaneio' };

export default async function PackingSlip({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireProfile();
  const order = await loadOrderDetail(id);
  if (!order) notFound();
  const supabase = await createClient();
  const { data: store } = await supabase
    .from('stores')
    .select('name, phone, document, address')
    .eq('id', profile.store_id)
    .single();
  const c = order.customers as unknown as {
    name: string;
    trade_name: string | null;
    whatsapp: string | null;
    city: string | null;
    state: string | null;
    document: string | null;
  } | null;
  const items = [...(order.order_items ?? [])].sort(
    (a, b) => a.ref.localeCompare(b.ref) || a.color.localeCompare(b.color) || compareSizes(a.size, b.size),
  );
  const groups = new Map<string, typeof items>();
  for (const i of items)
    groups.set(`${i.ref} · ${i.name} · ${i.color}`, [
      ...(groups.get(`${i.ref} · ${i.name} · ${i.color}`) ?? []),
      i,
    ]);
  const addr = (order.shipping_address ?? {}) as Record<string, string>;
  return (
    <div className="mx-auto max-w-3xl bg-card p-6 text-fg print:p-0">
      <div className="no-print mb-4 flex justify-end">
        <PrintButton />
      </div>
      <header className="flex items-start justify-between border-b-2 border-navy-800 pb-3">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/agata-logo-navy.svg" alt="Agata Jeans Wear" className="h-14" />
          <p className="mt-1 type-caption">
            {store?.name} {store?.phone ? `· ${formatPhoneBR(store.phone)}` : ''}
          </p>
        </div>
        <div className="text-right">
          <div className="type-overline text-fg-muted">Romaneio</div>
          <div className="font-mono text-3xl font-semibold">{order.code}</div>
          <div className="type-caption">{formatDateTimeBR(order.paid_at ?? order.created_at)}</div>
        </div>
      </header>
      <section className="mt-4 grid grid-cols-2 gap-4 text-sm">
        <div>
          <div className="type-overline text-fg-muted">Cliente</div>
          <div className="font-semibold">{c?.trade_name || c?.name}</div>
          <div>{c?.name}</div>
          {c?.document && <div>{formatDocument(c.document)}</div>}
          <div>{formatPhoneBR(c?.whatsapp)}</div>
          <div>{[addr.street, addr.number, addr.district].filter(Boolean).join(', ')}</div>
          <div>
            {c?.city}/{c?.state}
          </div>
        </div>
        <div>
          <div className="type-overline text-fg-muted">Envio</div>
          <div className="font-semibold">
            {order.shipping_type ? SHIPPING_LABELS[order.shipping_type] : 'A definir'}
          </div>
          {order.shipping_carrier && <div>{order.shipping_carrier}</div>}
          {order.tracking_code && <div className="font-mono">{order.tracking_code}</div>}
          <div className="mt-1">
            Vendedora: {(order.profiles as unknown as { full_name: string } | null)?.full_name}
          </div>
        </div>
      </section>
      <table className="mt-4 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line-strong text-left">
            <th className="py-1.5">Produto / cor</th>
            <th className="py-1.5">Grade</th>
            <th className="py-1.5 text-right">Peças</th>
            <th className="py-1.5 text-right">Total</th>
            <th className="w-8 py-1.5 text-center">✓</th>
          </tr>
        </thead>
        <tbody>
          {[...groups.entries()].map(([k, list]) => (
            <tr key={k} className="border-b border-line-subtle align-top">
              <td className="py-1.5 font-medium">{k}</td>
              <td className="py-1.5 font-mono text-xs">{list.map((i) => `${i.size}×${i.qty}`).join('  ')}</td>
              <td className="py-1.5 text-right font-mono">{list.reduce((s, i) => s + i.qty, 0)}</td>
              <td className="py-1.5 text-right">
                {formatBRL(list.reduce((s, i) => s + Number(i.total_cents), 0))}
              </td>
              <td className="py-1.5 text-center">☐</td>
            </tr>
          ))}
        </tbody>
      </table>
      <section className="mt-4 ml-auto w-64 text-sm">
        <div className="flex justify-between">
          <span>Peças</span>
          <b>{order.items_count}</b>
        </div>
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatBRL(order.subtotal_cents)}</span>
        </div>
        {Number(order.discount_cents) > 0 && (
          <div className="flex justify-between">
            <span>Desconto</span>
            <span>−{formatBRL(order.discount_cents)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Frete</span>
          <span>{formatBRL(order.shipping_cents)}</span>
        </div>
        <div className="mt-1 flex justify-between border-t border-line-strong pt-1 text-lg font-semibold">
          <span>Total</span>
          <span>{formatBRL(order.total_cents)}</span>
        </div>
      </section>
      {order.notes && <p className="mt-4 rounded-sm border border-line p-2 text-sm">Obs.: {order.notes}</p>}
      <section className="mt-8 break-before-page rounded-md border-2 border-dashed border-line-strong p-4 print:mt-0">
        <div className="type-overline text-fg-muted">Etiqueta de envio</div>
        <div className="mt-2 grid grid-cols-2 gap-4">
          <div>
            <div className="type-caption text-fg-muted">Destinatário</div>
            <div className="text-lg font-semibold">{c?.trade_name || c?.name}</div>
            <div>{c?.name}</div>
            <div>{[addr.street, addr.number, addr.district].filter(Boolean).join(', ')}</div>
            <div className="font-semibold">
              {c?.city}/{c?.state} {addr.zip ?? ''}
            </div>
            <div>{formatPhoneBR(c?.whatsapp)}</div>
          </div>
          <div>
            <div className="type-caption text-fg-muted">Remetente</div>
            <div className="font-semibold">{store?.name}</div>
            {store?.document && <div>{formatDocument(store.document)}</div>}
            <div>{formatPhoneBR(store?.phone)}</div>
            <div className="mt-3 font-mono text-2xl font-semibold">{order.code}</div>
            <div className="type-caption">
              {order.items_count} peças · {order.shipping_type ? SHIPPING_LABELS[order.shipping_type] : ''}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
