import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { loadBuilderConfig } from '@/lib/order-config';
import { OpenCash } from './open-cash';
import { PdvScreen } from './pdv-screen';

export const metadata = { title: 'PDV' };

export default async function PdvPage({
  searchParams,
}: {
  searchParams: Promise<{ credito?: string; ref?: string }>;
}) {
  const profile = await requireProfile('pdv');
  const sp = await searchParams;
  const supabase = await createClient();
  const [{ data: session }, cfg, { data: sellers }] = await Promise.all([
    supabase
      .from('cash_sessions')
      .select('id, opened_at, opening_cents')
      .eq('opened_by', profile.id)
      .eq('status', 'aberto')
      .maybeSingle(),
    loadBuilderConfig(profile),
    supabase
      .from('profiles')
      .select('id, full_name')
      .eq('role', 'vendedora')
      .eq('active', true)
      .order('full_name'),
  ]);
  if (!session) return <OpenCash />;
  return (
    <PdvScreen
      session={session}
      grids={cfg.grids}
      paymentMethods={cfg.paymentMethods}
      discountLimitBps={cfg.discountLimitBps}
      sellers={sellers ?? []}
      initialCredit={sp.credito ? { cents: Number(sp.credito) || 0, ref: sp.ref ?? '' } : null}
    />
  );
}
