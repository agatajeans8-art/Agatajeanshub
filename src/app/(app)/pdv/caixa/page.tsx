import { Badge, Card, DataTable, Money } from '@/components/ui';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { can, type Role } from '@/lib/roles';
import { formatDateTimeBR } from '@/lib/dates';
import { CashPanel } from './cash-panel';

export const metadata = { title: 'Caixa' };

export default async function CashPage() {
  const profile = await requireProfile('cash');
  const supabase = await createClient();
  const { data: session } = await supabase
    .from('cash_sessions')
    .select('id')
    .eq('opened_by', profile.id)
    .eq('status', 'aberto')
    .maybeSingle();
  const report = session ? (await supabase.rpc('cash_session_report', { p_session: session.id })).data : null;
  const { data: movs } = session
    ? await supabase
        .from('cash_movements')
        .select('id, type, amount_cents, note, created_at')
        .eq('session_id', session.id)
        .order('created_at', { ascending: false })
    : { data: [] };
  const isManager = can(profile.role as Role, 'dashboard');
  const { data: history } = await supabase
    .from('cash_sessions')
    .select(
      'id, opened_at, closed_at, opening_cents, expected_cents, counted_cents, difference_cents, status, profiles!cash_sessions_opened_by_fkey(full_name)',
    )
    .order('opened_at', { ascending: false })
    .limit(isManager ? 30 : 10);
  return (
    <div className="flex flex-col gap-4">
      {report ? (
        <CashPanel
          report={report as unknown as Parameters<typeof CashPanel>[0]['report']}
          movements={movs ?? []}
        />
      ) : (
        <Card title="Nenhum caixa aberto" subtitle="Abra o caixa na tela do PDV para começar a vender." />
      )}
      <Card title="Sessões anteriores" padded={false} bodyClassName="px-4 pb-4">
        <DataTable
          dense
          rows={(history ?? []).map((h) => ({
            ...h,
            operator: (h.profiles as unknown as { full_name: string } | null)?.full_name ?? '—',
          }))}
          columns={[
            { key: 'opened_at', label: 'Abertura', render: (h) => formatDateTimeBR(h.opened_at) },
            {
              key: 'closed_at',
              label: 'Fechamento',
              render: (h) =>
                h.closed_at ? formatDateTimeBR(h.closed_at) : <Badge tone="success">Aberto</Badge>,
            },
            { key: 'operator', label: 'Operador', hideOnMobile: true },
            {
              key: 'expected_cents',
              label: 'Esperado',
              align: 'right',
              render: (h) => (h.expected_cents === null ? '—' : <Money cents={h.expected_cents} />),
            },
            {
              key: 'counted_cents',
              label: 'Contado',
              align: 'right',
              render: (h) => (h.counted_cents === null ? '—' : <Money cents={h.counted_cents} />),
            },
            {
              key: 'difference_cents',
              label: 'Diferença',
              align: 'right',
              render: (h) =>
                h.difference_cents === null ? (
                  '—'
                ) : (
                  <span className={Number(h.difference_cents) === 0 ? 'text-positive' : 'text-negative'}>
                    <Money cents={h.difference_cents} />
                  </span>
                ),
            },
          ]}
        />
      </Card>
    </div>
  );
}
