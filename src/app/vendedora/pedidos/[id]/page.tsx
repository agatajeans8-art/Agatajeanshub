import { notFound } from 'next/navigation';
import { OrderDetail } from '@/components/orders/order-detail';
import { requireProfile } from '@/lib/auth';
import { loadOrderDetail } from '@/lib/order-detail';
import { loadBuilderConfig } from '@/lib/order-config';

export const metadata = { title: 'Pedido' };

export default async function SellerOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireProfile('orders.create');
  const [order, cfg] = await Promise.all([loadOrderDetail(id), loadBuilderConfig(profile)]);
  if (!order) notFound();
  return (
    <OrderDetail
      order={order}
      role="vendedora"
      storeId={profile.store_id}
      siteUrl={cfg.siteUrl}
      paymentHint={cfg.paymentHint}
      paymentMethods={cfg.paymentMethods}
      shippingTypes={cfg.shippingTypes}
      basePath="/vendedora/pedidos"
    />
  );
}
