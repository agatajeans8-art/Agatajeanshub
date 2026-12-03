import { RfmView, type RfmRow } from '@/components/customers/rfm-view';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { formatDateTimeBR } from '@/lib/dates';

export const metadata = { title: 'Matriz RFM' };

export default async function RfmPage({
  searchParams,
}: {
  searchParams: Promise<{ seg?: string; r?: string; f?: string }>;
}) {
  const profile = await requireProfile('customers.view_all');
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from('v_rfm').select('*').order('monetary_cents', { ascending: false });
  const computed = data?.[0]?.computed_at;
  return (
    <div className="flex flex-col gap-2">
      {computed && (
        <p className="type-caption text-fg-muted">
          Atualizado em {formatDateTimeBR(computed)} (recalcula todo dia às 03:00).
        </p>
      )}
      <RfmView
        rows={(data ?? []) as RfmRow[]}
        basePath="/clientes/rfm"
        sellerFirstName={profile.full_name.split(' ')[0] ?? ''}
        sp={sp}
      />
    </div>
  );
}
