import { AlertTriangle, ArrowUpRight, PackageX, Plus, Send, Shirt, TriangleAlert, UserX } from 'lucide-react';
import Link from 'next/link';
import {
  AreaChart,
  Avatar,
  Badge,
  BarChart,
  ButtonLink,
  Card,
  DonutChart,
  HBarList,
  Money,
} from '@/components/ui';
import { GoalCard, HeroRevenue, KpiGrid } from '@/components/dashboard/kpis';
import { LiveRefresh } from '@/components/dashboard/live-refresh';
import { PeriodPicker } from '@/components/dashboard/period-picker';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  loadAttention,
  loadBreakdowns,
  loadCalendar,
  loadGoal,
  loadKpis,
  loadRanking,
  loadSeries,
  loadStockWatch,
  type DashboardFilters,
} from '@/lib/dashboard';
import { resolvePeriod, type PeriodParams } from '@/lib/period';
import { can, type Role } from '@/lib/roles';
import { formatBRL, formatBRLCompact } from '@/lib/money';
import { ALERT_LABELS } from '@/lib/stock';

export const metadata = { title: 'Painel' };
export const dynamic = 'force-dynamic';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<PeriodParams & { top?: string }>;
}) {
  const profile = await requireProfile('dashboard');
  const role = profile.role as Role;
  const sp = await searchParams;
  const period = resolvePeriod(sp, 'mes');
  const filters: DashboardFilters = {
    seller: sp.vendedora || null,
    channel: sp.canal === 'pdv' || sp.canal === 'whatsapp' ? sp.canal : null,
    category: sp.categoria || null,
    collection: sp.colecao || null,
  };
  const supabase = await createClient();
  const cal = await loadCalendar(profile.store_id);
  const [kpis, series, br, ranking, goal, stock, att, sellers, cats, cols] = await Promise.all([
    loadKpis(profile.store_id, period, filters),
    loadSeries(profile.store_id, period, filters),
    loadBreakdowns(profile.store_id, period, filters),
    loadRanking(profile.store_id, period),
    loadGoal(profile.store_id, filters.seller ?? null, cal, filters.channel),
    loadStockWatch(profile.store_id),
    loadAttention(profile.store_id),
    supabase
      .from('profiles')
      .select('id, full_name')
      .eq('role', 'vendedora')
      .eq('active', true)
      .order('full_name'),
    supabase.from('categories').select('id, name').order('sort'),
    supabase.from('collections').select('id, name').order('name'),
  ]);
  const top = sp.top === 'qty' ? br.topQty : br.topRevenue;
  const topHref = (v: string) => {
    const p = new URLSearchParams(Object.entries(sp).filter(([, x]) => x) as [string, string][]);
    p.set('top', v);
    return `/painel?${p}`;
  };
  const attention = [
    {
      key: 'paid_waiting',
      label: 'Pedidos pagos aguardando separação',
      icon: Send,
      href: '/pedidos?canal=whatsapp',
      tone: 'warning' as const,
    },
    {
      key: 'stock_critical',
      label: 'Variações com estoque crítico',
      icon: PackageX,
      href: '/estoque?aba=alertas',
      tone: 'danger' as const,
    },
    {
      key: 'cant_lose_no_contact',
      label: 'Clientes “Não pode perder” sem contato há 14 dias',
      icon: UserX,
      href: '/clientes/rfm?seg=nao_pode_perder',
      tone: 'danger' as const,
    },
    {
      key: 'awaiting_payment',
      label: 'Pedidos aguardando pagamento',
      icon: AlertTriangle,
      href: '/pedidos?canal=whatsapp',
      tone: 'info' as const,
    },
    {
      key: 'meta_failed',
      label: 'Falhas de envio ao Meta',
      icon: TriangleAlert,
      href: '/marketing',
      tone: 'danger' as const,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PeriodPicker
          preset={period.preset}
          compare={period.compare}
          range={period.range}
          cmp={period.cmp}
          filters={{ sellers: sellers.data ?? [], categories: cats.data ?? [], collections: cols.data ?? [] }}
        />
        <LiveRefresh />
      </div>
      <p className="-mt-2 type-caption text-fg-muted">
        {period.label} <span className="mx-1">•</span> comparando com {period.cmpLabel}
      </p>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-5 xl:col-span-4">
          <HeroRevenue
            cur={kpis.current}
            prev={kpis.previous}
            cmpLabel={period.compare === 'ano_anterior' ? 'ano anterior' : 'período anterior'}
            actions={
              <>
                <ButtonLink href="/pdv" variant="glass-dark" size="sm" iconLeft={Plus}>
                  Nova venda
                </ButtonLink>
                <ButtonLink href="/relatorios" variant="glass-dark" size="sm" iconRight={ArrowUpRight}>
                  Relatório
                </ButtonLink>
              </>
            }
          />
        </div>
        <div className="col-span-12 lg:col-span-7 xl:col-span-4">
          <GoalCard g={goal} title={filters.seller ? 'Meta da vendedora (mês)' : 'Andamento da meta (mês)'} />
        </div>
        <Card id="atencao" title="Atenção hoje" className="col-span-12 xl:col-span-4">
          <ul className="flex flex-col gap-1">
            {attention.map((a) => {
              const n = Number(att[a.key] ?? 0);
              const I = a.icon;
              return (
                <li key={a.key}>
                  <Link
                    href={a.href}
                    className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm text-fg no-underline hover:bg-neutral-50 hover:no-underline"
                  >
                    <span className="flex items-center gap-2">
                      <I size={15} className="text-fg-muted" /> {a.label}
                    </span>
                    <Badge tone={n ? a.tone : 'success'} dot={false}>
                      {n}
                    </Badge>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="col-span-12">
          <KpiGrid cur={kpis.current} prev={kpis.previous} showMargin={can(role, 'margin')} />
        </div>

        <Card
          title={
            period.bucket === 'hour'
              ? 'Vendas por hora'
              : period.bucket === 'month'
                ? 'Vendas por mês'
                : 'Vendas por dia'
          }
          subtitle="Por canal"
          className="col-span-12 xl:col-span-7"
        >
          <BarChart
            data={series.bars}
            series={[
              { key: 'whatsapp', label: 'WhatsApp', color: 'var(--chart-1)' },
              { key: 'pdv', label: 'Loja (PDV)', color: 'var(--chart-2)' },
            ]}
            yFormat="brl_compact"
            valueFormat="brl"
            height={220}
          />
        </Card>
        <Card
          title="Evolução no período"
          subtitle={`Atual × ${period.compare === 'ano_anterior' ? 'ano anterior' : 'anterior'}`}
          className="col-span-12 xl:col-span-5"
        >
          <AreaChart
            data={series.current}
            compare={series.previous}
            labels={series.labels}
            yFormat="brl_compact"
            valueFormat="brl"
            height={220}
          />
        </Card>

        <Card title="Vendas por categoria" className="col-span-12 md:col-span-6 xl:col-span-4">
          <DonutChart
            segments={br.categories}
            valueFormat="cents"
            centerLabel="Total"
            centerValue={`R$ ${formatBRLCompact(kpis.current.revenue_cents)}`}
          />
        </Card>
        <Card title="Tamanhos mais vendidos" className="col-span-12 md:col-span-6 xl:col-span-4">
          <HBarList items={br.sizes.slice(0, 7)} valueFormat="pcs" />
        </Card>
        <Card title="Lavagens mais vendidas" className="col-span-12 md:col-span-6 xl:col-span-4">
          <HBarList items={br.washes.slice(0, 7)} valueFormat="pcs" color="var(--chart-3)" />
        </Card>

        <Card
          title="Top produtos"
          className="col-span-12 lg:col-span-7"
          action={
            <div className="flex gap-1 rounded-pill bg-neutral-150 p-0.75">
              <Link
                href={topHref('revenue')}
                className={`rounded-pill px-3 py-1 text-xs no-underline hover:no-underline ${sp.top !== 'qty' ? 'bg-card font-semibold text-fg shadow-glass' : 'text-fg-muted'}`}
              >
                Por valor
              </Link>
              <Link
                href={topHref('qty')}
                className={`rounded-pill px-3 py-1 text-xs no-underline hover:no-underline ${sp.top === 'qty' ? 'bg-card font-semibold text-fg shadow-glass' : 'text-fg-muted'}`}
              >
                Por peças
              </Link>
            </div>
          }
        >
          <ol className="flex flex-col gap-2">
            {top.map((p, i) => (
              <li key={p.product_id}>
                <Link
                  href={`/produtos/${p.product_id}`}
                  className="flex items-center gap-3 rounded-md p-1 no-underline hover:bg-neutral-25 hover:no-underline"
                >
                  <span className="w-5 text-center font-mono text-xs text-fg-muted">{i + 1}</span>
                  <span className="size-10 flex-none overflow-hidden rounded-sm bg-neutral-100">
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt="" className="size-full object-cover" />
                    ) : (
                      <span className="flex size-full items-center justify-center text-fg-subtle">
                        <Shirt size={18} />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-fg">
                    <span className="font-mono text-xs text-fg-muted">{p.ref}</span> {p.name}
                  </span>
                  <span className="font-mono text-xs text-fg-muted">{p.qty} pç</span>
                  <Money cents={p.revenue_cents} className="w-24 text-right text-sm font-semibold text-fg" />
                </Link>
              </li>
            ))}
            {!top.length && (
              <li className="py-6 text-center type-caption text-fg-muted">Sem vendas no período.</li>
            )}
          </ol>
        </Card>
        <Card title="Ranking de vendedoras" className="col-span-12 lg:col-span-5">
          <ol className="flex flex-col gap-3">
            {ranking.map((r) => (
              <li key={r.seller_id} className="flex items-center gap-3">
                <span className="w-5 text-center font-display font-semibold text-fg-muted">
                  {r.rank_position}º
                </span>
                <Avatar name={r.full_name} src={r.avatar_url} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{r.full_name}</div>
                  <div className="type-caption text-fg-muted">
                    {r.orders} pedidos · {r.pieces} pç{' '}
                    {r.goal_pct !== null && `· ${Number(r.goal_pct).toLocaleString('pt-BR')}% da meta`}
                  </div>
                </div>
                <Money cents={r.revenue_cents} className="text-sm font-semibold" />
              </li>
            ))}
          </ol>
        </Card>

        <Card
          title="Produtos acabando"
          className="col-span-12 lg:col-span-6"
          action={
            <ButtonLink href="/estoque?aba=alertas" size="sm" variant="ghost" iconRight={ArrowUpRight}>
              Ver todos
            </ButtonLink>
          }
        >
          <ul className="flex flex-col gap-2">
            {stock.alerts.map((a) => (
              <li key={a.variant_id} className="flex items-center justify-between gap-2 text-sm">
                <span className="min-w-0 truncate">
                  <span className="font-mono text-xs text-fg-muted">{a.ref}</span> {a.name} · {a.color}{' '}
                  {a.size}
                </span>
                <span className="flex flex-none items-center gap-2">
                  <Badge tone={ALERT_LABELS[a.level!]?.tone ?? 'neutral'} size="sm">
                    {ALERT_LABELS[a.level!]?.label}
                  </Badge>
                  <b className="w-8 text-right font-mono">{a.available}</b>
                </span>
              </li>
            ))}
            {!stock.alerts.length && <li className="type-caption text-fg-muted">Estoque saudável.</li>}
          </ul>
        </Card>
        <Card
          title={`Produtos parados (+${stock.staleDays} dias)`}
          className="col-span-12 lg:col-span-6"
          action={
            <ButtonLink href="/estoque/analise" size="sm" variant="ghost" iconRight={ArrowUpRight}>
              Análise
            </ButtonLink>
          }
        >
          <ul className="flex flex-col gap-2">
            {stock.stale.map((p) => (
              <li key={p.product_id} className="flex items-center justify-between gap-2 text-sm">
                <span className="min-w-0 truncate">
                  <span className="font-mono text-xs text-fg-muted">{p.ref}</span> {p.name}
                </span>
                <span className="flex-none type-caption text-fg-muted">
                  {p.on_hand} pç · {p.days_since_last_sale} dias
                </span>
              </li>
            ))}
            {!stock.stale.length && <li className="type-caption text-fg-muted">Nenhum produto parado.</li>}
          </ul>
        </Card>
      </div>
      <p className="type-caption text-fg-subtle">
        Valor vendido = mercadoria paga no período (sem frete), descontos aplicados, cancelamentos excluídos.
        Fuso: São Paulo. Frete no período: {formatBRL(kpis.current.shipping_cents)}.
      </p>
    </div>
  );
}
