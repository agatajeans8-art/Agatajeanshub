import { formatBRL } from './money';

/** Normaliza telefone BR para E.164 (+55DDDNÚMERO). Retorna null se inválido. */
export function toE164BR(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.length === 10 || d.length === 11) d = '55' + d;
  if (d.startsWith('0') && (d.length === 11 || d.length === 12)) d = '55' + d.slice(1);
  if (!/^55\d{10,11}$/.test(d)) return null;
  return '+' + d;
}

/** "(11) 98765-4321" */
export function formatPhoneBR(raw: string | null | undefined): string {
  const e = toE164BR(raw);
  if (!e) return raw ?? '';
  const n = e.slice(3);
  const ddd = n.slice(0, 2);
  const rest = n.slice(2);
  return rest.length === 9
    ? `(${ddd}) ${rest.slice(0, 5)}-${rest.slice(5)}`
    : `(${ddd}) ${rest.slice(0, 4)}-${rest.slice(4)}`;
}

export function waLink(phone: string | null | undefined, text: string): string {
  const e = toE164BR(phone);
  const q = encodeURIComponent(text);
  return e ? `https://wa.me/${e.slice(1)}?text=${q}` : `https://wa.me/?text=${q}`;
}

export interface OrderSummaryInput {
  code: string;
  customerName: string;
  sellerName?: string;
  items: { ref: string; name: string; color: string; size: string; qty: number; total_cents: number }[];
  subtotal_cents: number;
  discount_cents: number;
  shipping_cents: number;
  total_cents: number;
  shippingLabel?: string;
  publicUrl?: string;
  paymentHint?: string;
}

/** Resumo do pedido formatado para WhatsApp (negrito com *). */
export function orderSummaryText(o: OrderSummaryInput): string {
  const lines: string[] = [];
  lines.push(`*Agata Jeans Wear — Pedido ${o.code}*`);
  lines.push(`Cliente: ${o.customerName}`);
  if (o.sellerName) lines.push(`Vendedora: ${o.sellerName}`);
  lines.push('');
  // agrupa por REF + cor
  const groups = new Map<string, { title: string; sizes: string[]; qty: number; total: number }>();
  for (const it of o.items) {
    const key = `${it.ref}|${it.color}`;
    const g = groups.get(key) ?? { title: `${it.ref} ${it.name} — ${it.color}`, sizes: [], qty: 0, total: 0 };
    g.sizes.push(`${it.size}×${it.qty}`);
    g.qty += it.qty;
    g.total += it.total_cents;
    groups.set(key, g);
  }
  for (const g of groups.values()) {
    lines.push(`• ${g.title}`);
    lines.push(`  ${g.sizes.join('  ')}  (${g.qty} pç) ${formatBRL(g.total)}`);
  }
  const pieces = o.items.reduce((s, i) => s + i.qty, 0);
  lines.push('');
  lines.push(`Peças: ${pieces}`);
  lines.push(`Subtotal: ${formatBRL(o.subtotal_cents)}`);
  if (o.discount_cents) lines.push(`Desconto: -${formatBRL(o.discount_cents)}`);
  if (o.shipping_cents || o.shippingLabel)
    lines.push(`Frete${o.shippingLabel ? ` (${o.shippingLabel})` : ''}: ${formatBRL(o.shipping_cents)}`);
  lines.push(`*Total: ${formatBRL(o.total_cents)}*`);
  if (o.paymentHint) {
    lines.push('');
    lines.push(o.paymentHint);
  }
  if (o.publicUrl) {
    lines.push('');
    lines.push(`Veja o pedido completo: ${o.publicUrl}`);
  }
  return lines.join('\n');
}
