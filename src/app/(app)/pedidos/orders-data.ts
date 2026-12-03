import 'server-only';
import type { KanbanOrder } from '@/components/orders/kanban';
import { createClient } from '@/lib/supabase/server';
import type { OrderStatus } from '@/lib/orders';

export async function loadKanbanOrders(
  opts: { channel?: string; seller?: string; sellerOnly?: string; days?: number } = {},
) {
  const supabase = await createClient();
  const since = new Date(Date.now() - (opts.days ?? 10) * 86_400_000).toISOString();
  let q = supabase
    .from('orders')
    .select(
      'id, code, status, channel, total_cents, items_count, created_at, updated_at, tracking_code, customers(name, trade_name), profiles(full_name)',
    )
    .or(
      `status.in.(rascunho,aguardando_pagamento,pago,em_separacao,conferido,embalado,enviado),updated_at.gte.${since}`,
    )
    .order('created_at', { ascending: false })
    .limit(400);
  if (opts.channel) q = q.eq('channel', opts.channel as 'pdv' | 'whatsapp');
  if (opts.seller) q = q.eq('seller_id', opts.seller);
  if (opts.sellerOnly) q = q.eq('seller_id', opts.sellerOnly);
  const { data } = await q;
  return (data ?? []).map((o): KanbanOrder => ({
    id: o.id,
    code: o.code ?? '',
    status: o.status as OrderStatus,
    channel: o.channel,
    total_cents: Number(o.total_cents),
    items_count: o.items_count,
    created_at: o.created_at,
    tracking_code: o.tracking_code,
    customer: (() => {
      const c = o.customers as unknown as { name: string; trade_name: string | null } | null;
      return c ? c.trade_name || c.name : null;
    })(),
    seller: (o.profiles as unknown as { full_name: string } | null)?.full_name ?? null,
  }));
}
