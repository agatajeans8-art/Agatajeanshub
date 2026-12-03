import { redirect } from 'next/navigation';
import { OrderBuilder } from '@/components/orders/order-builder';
import { requireProfile } from '@/lib/auth';
import { loadBuilderConfig, loadBuilderInitial } from '@/lib/order-config';

export const metadata = { title: 'Editar pedido' };

export default async function EditOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireProfile('orders.create');
  const [cfg, initial] = await Promise.all([loadBuilderConfig(profile), loadBuilderInitial(id)]);
  if (!initial) redirect(`/pedidos/${id}`);
  return <OrderBuilder {...cfg} initial={initial} backHref="/pedidos" />;
}
