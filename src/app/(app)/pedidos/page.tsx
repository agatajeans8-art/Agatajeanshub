import { LayoutGrid, List, Plus } from 'lucide-react';
import Link from 'next/link';
import { Badge, ButtonLink, Card, DataTable, Money, Pagination, pageParams } from '@/components/ui';
import { storeSellers } from '@/lib/store-cache';
import { OrdersKanban } from '@/components/orders/kanban';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { can, type Role } from '@/lib/roles';
import { STATUS_LABELS, STATUS_TONE, type OrderStatus } from '@/lib/orders';
import { CHANNEL_LABELS } from '@/lib/labels';
import { formatDateTimeBR } from '@/lib/dates';
import { OrdersFilters } from './orders-filters';
import { loadKanbanOrders } from './orders-data';

export const metadata = { title: 'Pedidos' };

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ canal?: string; vendedora?: string; ver?: string; pagina?: string; q?: string }>;
}) {
  const profile = await requireProfile();
  const role = profile.role as Role;
  if (!can(role, 'orders.view_all') && !can(role, 'orders.fulfill')) return null;
  const sp = await searchParams;
  const channel = sp.canal ?? 'whatsapp';
  const view = sp.ver === 'lista' ? 'lista' : 'kanban';
  const supabase = await createClient();
  const { page, from, to } = pageParams(sp.pagina);
  const listQuery = async () => {
    let q = supabase
      .from('orders')
      .select(
        'id, code, status, channel, total_cents, items_count, created_at, customers(name, trade_name), profiles(full_name)',
        { count: 'exact' },
      )
      .order('created_at', { ascending: false })
      .range(from, to);
    if (channel !== 'todos') q = q.eq('channel', channel as 'pdv' | 'whatsapp');
    if (sp.vendedora) q = q.eq('seller_id', sp.vendedora);
    const n = Number((sp.q ?? '').replace(/\D/g, ''));
    if (n) q = q.eq('number', n);
    const { data, count } = await q;
    return {
      count: count ?? 0,
      rows: (data ?? []).map((o) => ({
        id: o.id,
        code: o.code ?? '',
        status: o.status as OrderStatus,
        channel: o.channel,
        total_cents: Number(o.total_cents),
        items_count: o.items_count,
        created_at: o.created_at,
        customer: (() => {
          const c = o.customers as unknown as { name: string; trade_name: string | null } | null;
          return c ? c.trade_name || c.name : null;
        })(),
        seller: (o.profiles as unknown as { full_name: string } | null)?.full_name ?? null,
      })),
    };
  };
  const [orders, list, sellers] = await Promise.all([
    view === 'kanban'
      ? loadKanbanOrders({ channel: channel === 'todos' ? undefined : channel, seller: sp.vendedora })
      : Promise.resolve([]),
    view === 'lista' ? listQuery() : Promise.resolve({ count: 0, rows: [] }),
    storeSellers(profile.store_id),
  ]);
  const fulfillOnly = role === 'estoque';
  const columns: OrderStatus[] = fulfillOnly
    ? ['pago', 'em_separacao', 'conferido', 'embalado', 'enviado', 'entregue']
    : [
        'rascunho',
        'aguardando_pagamento',
        'pago',
        'em_separacao',
        'conferido',
        'embalado',
        'enviado',
        'entregue',
        'cancelado',
      ];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <OrdersFilters sellers={sellers} showSeller={!fulfillOnly} />
        <div className="flex items-center gap-2">
          <ViewToggle view={view} sp={sp} />
          {can(role, 'orders.create') && (
            <ButtonLink href="/pedidos/novo" iconLeft={Plus}>
              Novo pedido
            </ButtonLink>
          )}
        </div>
      </div>
      {view === 'kanban' ? (
        <OrdersKanban
          orders={orders}
          columns={columns}
          allowedTargets={
            fulfillOnly ? ['em_separacao', 'conferido', 'embalado', 'enviado', 'entregue'] : undefined
          }
        />
      ) : (
        <Card padded={false} className="flex flex-col gap-3 p-4">
          <form className="max-w-xs">
            {Object.entries(sp)
              .filter(([k, v]) => v && k !== 'q' && k !== 'pagina')
              .map(([k, v]) => (
                <input key={k} type="hidden" name={k} value={v} />
              ))}
            <input
              name="q"
              defaultValue={sp.q}
              placeholder="Nº do pedido e Enter"
              inputMode="numeric"
              className="h-9 w-full rounded-control border border-line-strong bg-card px-3 font-body text-sm outline-none focus:border-line-focus"
            />
          </form>
          <DataTable
            rows={list.rows}
            columns={[
              {
                key: 'code',
                label: 'Pedido',
                render: (o) => (
                  <Link href={`/pedidos/${o.id}`} className="font-mono font-semibold">
                    {o.code}
                  </Link>
                ),
              },
              { key: 'customer', label: 'Cliente', render: (o) => o.customer ?? 'Consumidor' },
              {
                key: 'channel',
                label: 'Canal',
                hideOnMobile: true,
                render: (o) => CHANNEL_LABELS[o.channel],
              },
              { key: 'seller', label: 'Vendedora', hideOnMobile: true, render: (o) => o.seller ?? '—' },
              {
                key: 'status',
                label: 'Status',
                render: (o) => <Badge tone={STATUS_TONE[o.status]}>{STATUS_LABELS[o.status]}</Badge>,
              },
              { key: 'items_count', label: 'Peças', align: 'right' },
              {
                key: 'total_cents',
                label: 'Total',
                align: 'right',
                render: (o) => <Money cents={o.total_cents} />,
              },
              {
                key: 'created_at',
                label: 'Criado',
                hideOnMobile: true,
                render: (o) => formatDateTimeBR(o.created_at),
              },
            ]}
          />
          <Pagination page={page} total={list.count} path="/pedidos" params={sp} />
        </Card>
      )}
    </div>
  );
}

function ViewToggle({ view, sp }: { view: string; sp: Record<string, string | undefined> }) {
  const base = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
  const k = new URLSearchParams(base);
  k.delete('ver');
  const l = new URLSearchParams(base);
  l.set('ver', 'lista');
  return (
    <div className="inline-flex gap-0.5 rounded-pill bg-neutral-150 p-0.75">
      <Link
        href={`/pedidos?${k}`}
        aria-label="Kanban"
        className={`inline-flex h-8.5 items-center gap-1.5 rounded-pill px-3 text-sm no-underline hover:no-underline ${view === 'kanban' ? 'bg-card font-semibold text-fg shadow-glass' : 'text-fg-muted'}`}
      >
        <LayoutGrid size={14} /> Kanban
      </Link>
      <Link
        href={`/pedidos?${l}`}
        aria-label="Lista"
        className={`inline-flex h-8.5 items-center gap-1.5 rounded-pill px-3 text-sm no-underline hover:no-underline ${view === 'lista' ? 'bg-card font-semibold text-fg shadow-glass' : 'text-fg-muted'}`}
      >
        <List size={14} /> Lista
      </Link>
    </div>
  );
}
