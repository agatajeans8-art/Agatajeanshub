import 'server-only';
import type { BuilderInitial } from '@/components/orders/order-builder';
import type { Profile } from '@/lib/auth';
import { env } from '@/lib/env';
import { DEFAULT_DISCOUNT_LIMIT_BPS, type Role } from '@/lib/roles';
import { createClient } from '@/lib/supabase/server';

export async function loadBuilderConfig(profile: Profile) {
  const supabase = await createClient();
  const [{ data: settings }, { data: grids }] = await Promise.all([
    supabase.from('settings').select('*').eq('store_id', profile.store_id).maybeSingle(),
    supabase.from('size_grids').select('id, sizes'),
  ]);
  const limits = (settings?.discount_limits ?? {}) as Record<string, number>;
  const role = profile.role as Role;
  const paymentHint = [
    settings?.pix_key ? `Pix: ${settings.pix_key}` : null,
    settings?.payment_instructions ?? null,
  ]
    .filter(Boolean)
    .join('\n');
  return {
    grids: Object.fromEntries((grids ?? []).map((g) => [g.id, g.sizes])) as Record<string, string[]>,
    minRule: {
      min_pieces: settings?.min_order_pieces ?? 10,
      min_value_cents: Number(settings?.min_order_value_cents ?? 0),
      mode: (settings?.min_order_mode ?? 'any') as 'any' | 'all',
    },
    discountLimitBps: profile.discount_limit_bps ?? limits[role] ?? DEFAULT_DISCOUNT_LIMIT_BPS[role],
    shippingTypes: settings?.shipping_types ?? ['transportadora', 'correios', 'excursao', 'retirada'],
    paymentMethods: settings?.payment_methods ?? ['pix', 'cartao_credito', 'link', 'boleto'],
    siteUrl: env.siteUrl,
    paymentHint: paymentHint || undefined,
  };
}

/** Carrega um rascunho/pedido aguardando pagamento para edição no montador. */
export async function loadBuilderInitial(orderId: string): Promise<BuilderInitial | null> {
  const supabase = await createClient();
  const { data: o } = await supabase
    .from('orders')
    .select(
      'id, status, origin, discount_cents, shipping_cents, shipping_type, notes, customers(id, name, trade_name, whatsapp, city, state, document, seller_id, origin), order_items(variant_id, product_id, qty)',
    )
    .eq('id', orderId)
    .maybeSingle();
  if (!o || !['rascunho', 'aguardando_pagamento'].includes(o.status)) return null;
  const items = (o.order_items ?? []) as { variant_id: string; product_id: string; qty: number }[];
  const productIds = [...new Set(items.map((i) => i.product_id))];
  const { data: products } = productIds.length
    ? await supabase
        .from('products')
        .select(
          'id, ref, name, wholesale_price_cents, closed_grid_discount_bps, cover_image_url, grid_id, product_price_tiers(min_qty, price_cents), product_variants(id, sku, ean, color, size, active, price_cents, stock_balances(available, on_hand))',
        )
        .in('id', productIds)
    : { data: [] };
  return {
    id: o.id,
    customer: o.customers as unknown as BuilderInitial['customer'],
    origin: o.origin,
    discount_cents: Number(o.discount_cents),
    shipping_cents: Number(o.shipping_cents),
    shipping_type: o.shipping_type,
    notes: o.notes,
    products: (products ?? []) as unknown as BuilderInitial['products'],
    qty: Object.fromEntries(items.map((i) => [i.variant_id, i.qty])),
  };
}
