import { UserPlus } from 'lucide-react';
import { ButtonLink } from '@/components/ui';
import { RfmView, type RfmRow } from '@/components/customers/rfm-view';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Minhas clientes' };

export default async function SellerCustomers({
  searchParams,
}: {
  searchParams: Promise<{ seg?: string; r?: string; f?: string }>;
}) {
  const profile = await requireProfile('orders.create');
  const sp = await searchParams;
  const supabase = await createClient();
  // RLS garante: só as clientes desta vendedora
  const { data } = await supabase.from('v_rfm').select('*').order('monetary_cents', { ascending: false });
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="type-h2">Minhas clientes</h1>
        <ButtonLink href="/vendedora/clientes/novo" variant="secondary" iconLeft={UserPlus}>
          Nova cliente
        </ButtonLink>
      </div>
      <RfmView
        rows={(data ?? []) as RfmRow[]}
        basePath="/vendedora/clientes"
        sellerFirstName={profile.full_name.split(' ')[0] ?? ''}
        sp={sp}
      />
    </div>
  );
}
