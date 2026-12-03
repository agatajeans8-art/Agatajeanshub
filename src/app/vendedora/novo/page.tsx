import { OrderBuilder } from '@/components/orders/order-builder';
import { requireProfile } from '@/lib/auth';
import { loadBuilderConfig } from '@/lib/order-config';

export const metadata = { title: 'Novo pedido' };

export default async function SellerNewOrder() {
  const profile = await requireProfile('orders.create');
  const cfg = await loadBuilderConfig(profile);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="type-h2">Novo pedido</h1>
      <OrderBuilder {...cfg} backHref="/vendedora/pedidos" />
    </div>
  );
}
