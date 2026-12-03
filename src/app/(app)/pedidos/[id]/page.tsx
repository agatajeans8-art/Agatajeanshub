import { notFound } from 'next/navigation';
import { OrderDetail } from '@/components/orders/order-detail';
import { requireProfile } from '@/lib/auth';
import { loadOrderDetail } from '@/lib/order-detail';
import { loadBuilderConfig } from '@/lib/order-config';
import type { Role } from '@/lib/roles';

export const metadata = { title: 'Pedido' };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireProfile();
  const [order, cfg] = await Promise.all([loadOrderDetail(id), loadBuilderConfig(profile)]);
  if (!order) notFound();
  return (
    <OrderDetail
      order={order}
      role={profile.role as Role}
      storeId={profile.store_id}
      siteUrl={cfg.siteUrl}
      paymentHint={cfg.paymentHint}
      paymentMethods={cfg.paymentMethods}
      shippingTypes={cfg.shippingTypes}
    />
  );
}
