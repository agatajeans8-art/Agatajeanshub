'use client';
import { useRouter } from 'next/navigation';
import { CustomerQuickForm } from '@/components/orders/customer-quick-form';

export function NewCustomer({
  sellers,
  basePath = '/clientes',
}: {
  sellers: { id: string; full_name: string }[];
  basePath?: string;
}) {
  const router = useRouter();
  return <CustomerQuickForm sellers={sellers} onSaved={(c) => router.push(`${basePath}/${c.id}`)} />;
}
