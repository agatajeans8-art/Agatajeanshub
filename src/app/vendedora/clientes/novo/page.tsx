import { Card } from '@/components/ui';
import { requireProfile } from '@/lib/auth';
import { NewCustomer } from '@/app/(app)/clientes/novo/new-customer';

export const metadata = { title: 'Nova cliente' };

export default async function SellerNewCustomer() {
  await requireProfile('customers.edit');
  return (
    <Card title="Nova cliente" subtitle="Ela entra na sua carteira automaticamente.">
      <NewCustomer sellers={[]} basePath="/vendedora/clientes" />
    </Card>
  );
}
