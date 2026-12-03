import { ArrowUpRight, Plus, Trophy, Wallet } from 'lucide-react';
import Link from 'next/link';
import {
  Avatar,
  Badge,
  ButtonLink,
  Card,
  HeroCard,
  Money,
  ProgressBar,
  StatCard,
  DeltaBadge,
} from '@/components/ui';
import { GoalCard, KpiGrid } from '@/components/dashboard/kpis';
import { PeriodPicker } from '@/components/dashboard/period-picker';
import { LiveRefresh } from '@/components/dashboard/live-refresh';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { loadCalendar, loadGoal, loadKpis, loadRanking } from '@/lib/dashboard';
import { resolvePeriod, type PeriodParams } from '@/lib/period';
import { monthCommission } from '@/lib/goals';
import { startOfMonth, today } from '@/lib/dates';
import { formatBRL, formatBRLValue, formatPct, pctChange } from '@/lib/money';
import { SEGMENT_LABELS, SEGMENT_TONE, type RfmSegment } from '@/lib/rfm';
import { STATUS_LABELS, STATUS_TONE, type OrderStatus } from '@/lib/orders';

export const metadata = { title: 'Meu painel' };
export const dynamic = 'force-dynamic';

const PRIORITY: RfmSegment[] = [
  'nao_pode_perder',
  'em_risco',
  'precisam_atencao',
  'quase_dormindo',
  'novos',
  'potenciais_leais',
  'campeoes',
];

export default async function SellerHome({ searchParams }: { searchParams: Promise<PeriodParams> }) {
  const profile = await requireProfile('orders.create');
  const sp = await searchParams;
  const period = resolvePeriod(sp, 'mes');
  const supabase = await createClient();
  const cal = await loadCalendar(profile.store_id);
  const [kpis, goal, ranking, { data: rule }, { data: rfm }, { data: openOrders }] = await Promise.all([
    loadKpis(profile.store_id, period, { seller: profile.id }),
    loadGoal(profile.store_id, profile.id, cal),
    loadRanking(profile.store_id, { ...period, range: { from: startOfMonth(today()), to: today() } }),
    supabase
      .from('commission_rules')
      .select('rate_bps, goal_bonus_bps, goal_bonus_fixed_cents')
      .eq('seller_id', profile.id)
      .maybeSingle(),
    supabase.from('v_rfm').select('customer_id, segment, last_contact_at'),
    supabase
      .from('orders')
      .select('status')
      .in('status', [
        'rascunho',
        'aguardando_pagamento',
        'pago',
        'em_separacao',
        'conferido',
        'embalado',
        'enviado',
      ]),
  ]);
  const r = rule ?? { rate_bps: profile.commission_rate_bps, goal_bonus_bps: 0, goal_bonus_fixed_cents: 0 };
  const projected = monthCommission(
    {
      rate_bps: r.rate_bps,
      goal_bonus_bps: r.goal_bonus_bps,
      goal_bonus_fixed_cents: Number(r.goal_bonus_fixed_cents),
    },
    goal.projection_cents,
    goal.goal_cents,
  );
  const segCount = PRIORITY.map((s) => ({
    s,
    n: (rfm ?? []).filter((x) => x.segment === s).length,
    pending: (rfm ?? []).filter(
      (x) =>
        x.segment === s &&
        (!x.last_contact_at || Date.now() - new Date(x.last_contact_at).getTime() > 14 * 86_400_000),
    ).length,
  })).filter((x) => x.n > 0);
  const byStatus = (openOrders ?? []).reduce<Record<string, number>>(
    (a, o) => ({ ...a, [o.status]: (a[o.status] ?? 0) + 1 }),
    {},
  );
  const me = ranking.find((x) => x.is_me);
  const p = pctChange(kpis.current.revenue_cents, kpis.previous.revenue_cents);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <PeriodPicker preset={period.preset} compare={period.compare} range={period.range} cmp={period.cmp} />
        <LiveRefresh />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <HeroCard
          label="Minhas vendas"
          value={formatBRLValue(kpis.current.revenue_cents)}
          delta={<DeltaBadge value={p} label={p === null ? 'novo' : formatPct(p)} solidOnDark />}
          caption={`vs. ${formatBRL(kpis.previous.revenue_cents)}`}
          actions={
            <ButtonLink href="/vendedora/novo" variant="glass-dark" iconLeft={Plus} size="lg">
              Novo pedido
            </ButtonLink>
          }
        />
        <GoalCard g={goal} title="Minha meta do mês" />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard
          variant="card"
          icon={Wallet}
          label="Comissão no mês"
          value={formatBRL(goal.commission_cents)}
          caption={`Prevista: ${formatBRL(projected.total_cents)}`}
        />
        <StatCard
          variant="card"
          label="Meta do dia"
          value={formatBRL(goal.daily_needed_cents)}
          caption={`${goal.business_days_left} dias úteis restantes`}
        />
        <StatCard
          variant="card"
          icon={Trophy}
          label="Minha posição"
          value={me ? `${me.rank_position}º` : '—'}
          caption={`de ${ranking.length} vendedoras`}
        />
        <StatCard
          variant="card"
          label="Pedidos em aberto"
          value={Object.values(byStatus).reduce((s, n) => s + n, 0)}
          caption={`${byStatus.aguardando_pagamento ?? 0} aguardando pagamento`}
        />
      </div>
      <KpiGrid cur={kpis.current} prev={kpis.previous} showMargin={false} />
      <div className="grid gap-4 md:grid-cols-2">
        <Card
          title="Reativar clientes"
          subtitle="Clientes da sua carteira por segmento RFM"
          action={
            <ButtonLink href="/vendedora/clientes" size="sm" variant="ghost" iconRight={ArrowUpRight}>
              Ver
            </ButtonLink>
          }
        >
          <ul className="flex flex-col gap-1">
            {segCount.map(({ s, n, pending }) => (
              <li key={s}>
                <Link
                  href={`/vendedora/clientes?seg=${s}`}
                  className="flex items-center justify-between rounded-md px-2 py-2 no-underline hover:bg-neutral-50 hover:no-underline"
                >
                  <Badge tone={SEGMENT_TONE[s]}>{SEGMENT_LABELS[s]}</Badge>
                  <span className="text-sm text-fg">
                    <b>{n}</b>
                    {pending > 0 && <span className="ml-1 text-amber-700">· {pending} para chamar</span>}
                  </span>
                </Link>
              </li>
            ))}
            {!segCount.length && (
              <li className="type-caption text-fg-muted">
                Sua carteira aparece aqui depois das primeiras vendas.
              </li>
            )}
          </ul>
        </Card>
        <Card
          title="Meus pedidos"
          action={
            <ButtonLink href="/vendedora/pedidos" size="sm" variant="ghost" iconRight={ArrowUpRight}>
              Kanban
            </ButtonLink>
          }
        >
          <ul className="flex flex-col gap-1.5">
            {(
              [
                'rascunho',
                'aguardando_pagamento',
                'pago',
                'em_separacao',
                'embalado',
                'enviado',
              ] as OrderStatus[]
            ).map((s) => (
              <li key={s} className="flex items-center justify-between text-sm">
                <Badge tone={STATUS_TONE[s]}>{STATUS_LABELS[s]}</Badge>
                <b className="font-mono">{byStatus[s] ?? 0}</b>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card title="Ranking do mês">
        <ol className="flex flex-col gap-3">
          {ranking.map((x) => (
            <li
              key={x.seller_id}
              className={`flex items-center gap-3 rounded-md p-1.5 ${x.is_me ? 'bg-navy-50' : ''}`}
            >
              <span className="w-6 text-center font-display font-semibold text-fg-muted">
                {x.rank_position}º
              </span>
              <Avatar name={x.full_name} src={x.avatar_url} size={32} />
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                {x.is_me ? 'Você' : x.full_name}
              </span>
              {x.revenue_cents !== null ? (
                <Money cents={x.revenue_cents} className="text-sm font-semibold" />
              ) : (
                <span className="type-caption text-fg-subtle">valor oculto</span>
              )}
              {x.goal_pct !== null && (
                <ProgressBar
                  value={Number(x.goal_pct)}
                  className="w-20"
                  height={6}
                  variant={Number(x.goal_pct) >= 100 ? 'success' : 'brand'}
                />
              )}
            </li>
          ))}
        </ol>
      </Card>
    </div>
  );
}
