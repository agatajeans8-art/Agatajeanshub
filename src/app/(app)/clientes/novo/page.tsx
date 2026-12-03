import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { Card } from '@/components/ui';
import { NewCustomer } from './new-customer';

export const metadata = { title: 'Nova cliente' };

export default async function NewCustomerPage() {
  await requireProfile('customers.edit');
  const supabase = await createClient();
  const { data: sellers } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('role', 'vendedora')
    .eq('active', true)
    .order('full_name');
  return (
    <Card title="Nova cliente" subtitle="Lojista (CNPJ ou CPF)" className="mx-auto w-full max-w-3xl">
      <NewCustomer sellers={sellers ?? []} />
    </Card>
  );
}
