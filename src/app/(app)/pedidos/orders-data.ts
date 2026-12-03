import 'server-only';
import type { KanbanOrder } from '@/components/orders/kanban';
import { createClient } from '@/lib/supabase/server';
import type { OrderStatus } from '@/lib/orders';

const OPEN: OrderStatus[] = [
  'rascunho',
  'aguardando_pagamento',
  'pago',
  'em_separacao',
  'conferido',
  'embalado',
  'enviado',
];
const SELECT =
  'id, code, status, channel, total_cents, items_count, created_at, tracking_code, customers(name, trade_name), profiles(full_name)';

/**
 * Kanban: todos os pedidos em aberto (até 200) + só os entregues/cancelados recentes (até 30).
 * Duas consultas em paralelo, cada uma pelo índice de status — antes: OR com 400 linhas.
 */
export async function loadKanbanOrders(
  opts: { channel?: string; seller?: string; sellerOnly?: string; days?: number } = {},
) {
  const supabase = await createClient();
  const since = new Date(Date.now() - (opts.days ?? 3) * 86_400_000).toISOString();
  const scope = <T extends { eq: (c: string, v: string) => T }>(q: T) => {
    let r = q;
    if (opts.channel) r = r.eq('channel', opts.channel);
    if (opts.seller) r = r.eq('seller_id', opts.seller);
    if (opts.sellerOnly) r = r.eq('seller_id', opts.sellerOnly);
    return r;
  };
  const [open, closed] = await Promise.all([
    scope(supabase.from('orders').select(SELECT).in('status', OPEN))
      .order('created_at', { ascending: false })
      .limit(200),
    scope(
      supabase.from('orders').select(SELECT).in('status', ['entregue', 'cancelado']).gte('updated_at', since),
    )
      .order('updated_at', { ascending: false })
      .limit(30),
  ]);
  return [...(open.data ?? []), ...(closed.data ?? [])].map((o): KanbanOrder => ({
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
