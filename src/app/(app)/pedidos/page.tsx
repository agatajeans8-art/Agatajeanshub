import { LayoutGrid, List, Plus } from 'lucide-react';
import Link from 'next/link';
import { Badge, ButtonLink, Card, DataTable, Money } from '@/components/ui';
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
  searchParams: Promise<{ canal?: string; vendedora?: string; ver?: string }>;
}) {
  const profile = await requireProfile();
  const role = profile.role as Role;
  if (!can(role, 'orders.view_all') && !can(role, 'orders.fulfill')) return null;
  const sp = await searchParams;
  const channel = sp.canal ?? 'whatsapp';
  const supabase = await createClient();
  const [orders, { data: sellers }] = await Promise.all([
    loadKanbanOrders({ channel: channel === 'todos' ? undefined : channel, seller: sp.vendedora }),
    supabase
      .from('profiles')
      .select('id, full_name')
      .eq('role', 'vendedora')
      .eq('active', true)
      .order('full_name'),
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
  const view = sp.ver === 'lista' ? 'lista' : 'kanban';
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <OrdersFilters sellers={sellers ?? []} showSeller={!fulfillOnly} />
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
        <Card padded={false} className="p-4">
          <DataTable
            rows={orders.map((o) => ({ ...o }))}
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
