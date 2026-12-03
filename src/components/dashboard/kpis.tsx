import {
  Ban,
  CalendarClock,
  Package,
  Percent,
  Receipt,
  Repeat,
  ShoppingBag,
  Target,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { Badge, DeltaBadge, HeroCard, ProgressBar, StatCard } from '@/components/ui';
import type { Kpis } from '@/lib/dashboard';
import type { GoalProgress } from '@/lib/goals';
import { formatBRL, formatBRLValue, formatInt, formatPct, pctChange } from '@/lib/money';

function delta(cur: number, prev: number, invert = false) {
  const p = pctChange(cur, prev);
  return <DeltaBadge value={p} label={p === null ? 'novo' : formatPct(p)} invert={invert} />;
}

export function HeroRevenue({
  cur,
  prev,
  cmpLabel,
  actions,
}: {
  cur: Kpis;
  prev: Kpis;
  cmpLabel: string;
  actions?: React.ReactNode;
}) {
  const p = pctChange(cur.revenue_cents, prev.revenue_cents);
  return (
    <HeroCard
      label="Valor vendido"
      value={formatBRLValue(cur.revenue_cents)}
      delta={<DeltaBadge value={p} label={p === null ? 'novo' : formatPct(p)} solidOnDark />}
      caption={`vs. ${formatBRL(prev.revenue_cents)} · ${cmpLabel}`}
      actions={actions}
    />
  );
}

export function GoalCard({
  g,
  title = 'Andamento da meta',
}: {
  g: GoalProgress & { month: string };
  title?: string;
}) {
  if (!g.goal_cents) {
    return (
      <div className="flex flex-col justify-center gap-2 rounded-card border border-line-subtle bg-card p-5 shadow-xs">
        <span className="font-ui text-sm font-medium text-fg-muted">{title}</span>
        <span className="type-caption text-fg-muted">
          Nenhuma meta definida para este mês. Cadastre em Metas.
        </span>
      </div>
    );
  }
  const hit = g.sold_cents >= g.goal_cents;
  return (
    <div className="flex flex-col gap-3 rounded-card border border-line-subtle bg-card p-5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 font-ui text-sm font-medium text-fg-muted">
          <Target size={15} /> {title}
        </span>
        {hit ? (
          <Badge tone="success" variant="solid">
            Meta batida
          </Badge>
        ) : (
          <Badge tone={g.on_track ? 'success' : 'warning'}>
            {g.on_track ? 'No ritmo' : 'Abaixo do ritmo'}
          </Badge>
        )}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="font-display text-3xl font-medium tracking-tight">
          {formatPct(g.pct, { sign: false })}
        </span>
        <span className="type-caption text-fg-muted">
          {formatBRL(g.sold_cents)} de {formatBRL(g.goal_cents)}
        </span>
      </div>
      <ProgressBar value={g.pct} variant={hit ? 'success' : 'brand'} />
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div>
          <dt className="type-caption text-fg-muted">Falta</dt>
          <dd className="font-semibold tnum">{formatBRL(g.remaining_cents)}</dd>
        </div>
        <div>
          <dt className="type-caption text-fg-muted">Meta do dia</dt>
          <dd className="font-semibold tnum">{formatBRL(g.daily_needed_cents)}</dd>
        </div>
        <div>
          <dt className="type-caption text-fg-muted">Projeção de fechamento</dt>
          <dd className="font-semibold tnum">
            {formatBRL(g.projection_cents)}{' '}
            <span className="font-normal text-fg-muted">
              ({formatPct(g.projection_pct, { sign: false, digits: 0 })})
            </span>
          </dd>
        </div>
        <div>
          <dt className="type-caption text-fg-muted">Dias úteis restantes</dt>
          <dd className="inline-flex items-center gap-1 font-semibold tnum">
            <CalendarClock size={13} /> {g.business_days_left} de {g.business_days_total}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function KpiGrid({ cur, prev, showMargin }: { cur: Kpis; prev: Kpis; showMargin: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      <StatCard
        label="Ticket médio"
        icon={Receipt}
        value={formatBRL(cur.avg_ticket_cents)}
        delta={delta(cur.avg_ticket_cents, prev.avg_ticket_cents)}
      />
      <StatCard
        label="Pedidos"
        icon={ShoppingBag}
        value={formatInt(cur.orders)}
        delta={delta(cur.orders, prev.orders)}
      />
      <StatCard
        label="Peças vendidas"
        icon={Package}
        value={formatInt(cur.pieces)}
        delta={delta(cur.pieces, prev.pieces)}
      />
      <StatCard
        label="Peças por pedido (PA)"
        icon={Package}
        value={Number(cur.pa).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}
        delta={delta(Number(cur.pa), Number(prev.pa))}
      />
      <StatCard
        label="Novos clientes"
        icon={UserPlus}
        value={formatInt(cur.new_customers)}
        delta={delta(cur.new_customers, prev.new_customers)}
      />
      <StatCard
        label="Clientes recorrentes"
        icon={Repeat}
        value={formatInt(cur.recurring_customers)}
        delta={delta(cur.recurring_customers, prev.recurring_customers)}
        caption={`${formatInt(cur.active_customers)} compraram no período`}
      />
      {showMargin && cur.margin_cents !== null && (
        <StatCard
          label="Margem bruta"
          icon={Percent}
          value={formatBRL(cur.margin_cents)}
          delta={delta(cur.margin_cents ?? 0, prev.margin_cents ?? 0)}
          caption={
            cur.margin_pct !== null
              ? `${Number(cur.margin_pct).toLocaleString('pt-BR')}% do vendido`
              : undefined
          }
        />
      )}
      <StatCard
        label="Cancelamentos"
        icon={Ban}
        value={formatInt(cur.canceled_orders)}
        delta={delta(cur.canceled_orders, prev.canceled_orders, true)}
        caption={formatBRL(cur.canceled_cents)}
      />
      {!showMargin && (
        <StatCard
          label="Comissões"
          icon={Wallet}
          value={formatBRL(cur.commission_cents)}
          delta={delta(cur.commission_cents, prev.commission_cents)}
        />
      )}
    </div>
  );
}
