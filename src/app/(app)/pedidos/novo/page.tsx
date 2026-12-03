import { OrderBuilder } from '@/components/orders/order-builder';
import { requireProfile } from '@/lib/auth';
import { loadBuilderConfig } from '@/lib/order-config';

export const metadata = { title: 'Novo pedido' };

export default async function NewOrderPage() {
  const profile = await requireProfile('orders.create');
  const cfg = await loadBuilderConfig(profile);
  return <OrderBuilder {...cfg} backHref="/pedidos" />;
}
