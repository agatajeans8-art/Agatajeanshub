import { Plus } from 'lucide-react';
import { ButtonLink } from '@/components/ui';
import { OrdersKanban } from '@/components/orders/kanban';
import { requireProfile } from '@/lib/auth';
import { loadKanbanOrders } from '@/app/(app)/pedidos/orders-data';

export const metadata = { title: 'Meus pedidos' };

export default async function SellerOrders() {
  const profile = await requireProfile('orders.create');
  const orders = await loadKanbanOrders({ sellerOnly: profile.id, days: 15 });
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="type-h2">Meus pedidos</h1>
        <ButtonLink href="/vendedora/novo" iconLeft={Plus}>
          Novo pedido
        </ButtonLink>
      </div>
      <OrdersKanban
        orders={orders}
        basePath="/vendedora/pedidos"
        columns={[
          'rascunho',
          'aguardando_pagamento',
          'pago',
          'em_separacao',
          'conferido',
          'embalado',
          'enviado',
          'entregue',
          'cancelado',
        ]}
        allowedTargets={['aguardando_pagamento', 'cancelado']}
      />
    </div>
  );
}
