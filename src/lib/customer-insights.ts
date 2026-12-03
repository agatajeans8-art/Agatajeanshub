import 'server-only';
import { createClient } from '@/lib/supabase/server';
import { addDays, diffDays, toLocalDate } from '@/lib/dates';
import { compareSizes } from '@/lib/sku';

export async function loadCustomerProfile(id: string) {
  const supabase = await createClient();
  const [{ data: customer }, { data: orders }, { data: rfm }, { data: consents }, { data: attribution }] =
    await Promise.all([
      supabase
        .from('customers')
        .select('*, profiles!customers_seller_id_fkey(full_name)')
        .eq('id', id)
        .maybeSingle(),
      supabase
        .from('orders')
        .select(
          'id, code, status, channel, total_cents, subtotal_cents, discount_cents, items_count, paid_at, created_at, order_items(ref, name, color, size, qty, total_cents)',
        )
        .eq('customer_id', id)
        .order('created_at', { ascending: false })
        .limit(200),
      supabase.from('v_rfm').select('*').eq('customer_id', id).maybeSingle(),
      supabase
        .from('customer_consents')
        .select('granted, purpose, source, created_at')
        .eq('customer_id', id)
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('attribution')
        .select('source, campaign_name, ad_name, utm_campaign, ctwa_clid, fbc, created_at')
        .eq('customer_id', id)
        .order('created_at')
        .limit(5),
    ]);
  if (!customer) return null;
  const paid = (orders ?? [])
    .filter((o) => o.paid_at && o.status !== 'cancelado')
    .sort((a, b) => a.paid_at!.localeCompare(b.paid_at!));
  const revenue = paid.reduce((s, o) => s + Number(o.subtotal_cents) - Number(o.discount_cents), 0);
  const dates = paid.map((o) => toLocalDate(o.paid_at!));
  const gaps = dates.slice(1).map((d, i) => diffDays(dates[i]!, d));
  const avgGap = gaps.length ? Math.round(gaps.reduce((s, g) => s + g, 0) / gaps.length) : null;
  const last = dates[dates.length - 1] ?? null;
  const sizes = new Map<string, number>();
  const refs = new Map<string, { ref: string; name: string; qty: number }>();
  const washes = new Map<string, number>();
  for (const o of paid)
    for (const i of o.order_items ?? []) {
      sizes.set(i.size, (sizes.get(i.size) ?? 0) + i.qty);
      washes.set(i.color, (washes.get(i.color) ?? 0) + i.qty);
      const r = refs.get(i.ref) ?? { ref: i.ref, name: i.name, qty: 0 };
      r.qty += i.qty;
      refs.set(i.ref, r);
    }
  return {
    customer,
    orders: orders ?? [],
    rfm,
    consents: consents ?? [],
    attribution: attribution ?? [],
    stats: {
      orders: paid.length,
      revenue,
      avgTicket: paid.length ? Math.round(revenue / paid.length) : 0,
      pieces: paid.reduce((s, o) => s + o.items_count, 0),
      avgGap,
      last,
      nextPurchase: last && avgGap ? addDays(last, avgGap) : null,
      sizes: [...sizes.entries()]
        .sort((a, b) => compareSizes(a[0], b[0]))
        .map(([label, value]) => ({ label, value })),
      topRefs: [...refs.values()].sort((a, b) => b.qty - a.qty).slice(0, 6),
      topWashes: [...washes.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([label, value]) => ({ label, value })),
    },
  };
}
