import { AlertTriangle, ArrowUpRight, PackageX, Plus, Send, Shirt, TriangleAlert, UserX } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Suspense } from 'react';
import { Avatar, Badge, ButtonLink, Card, CardSkeleton, Money } from '@/components/ui';
import { GoalCard, HeroRevenue, KpiGrid } from '@/components/dashboard/kpis';
import { LiveRefresh } from '@/components/dashboard/live-refresh';
import { PeriodPicker } from '@/components/dashboard/period-picker';
import { requireProfile } from '@/lib/auth';
import {
  breakdownsFor,
  kpisFor,
  loadAttention,
  loadGoal,
  loadRanking,
  loadSeries,
  loadStockWatch,
  type DashboardFilters,
} from '@/lib/dashboard';
import { resolvePeriod, type PeriodParams, type ResolvedPeriod } from '@/lib/period';
import { can, type Role } from '@/lib/roles';
import { storeConfig, storeSellers } from '@/lib/store-cache';
import { formatBRL, formatBRLCompact } from '@/lib/money';
import { ALERT_LABELS } from '@/lib/stock';

// gráficos com import dinâmico (fora do bundle inicial)
const BarChart = dynamic(() => import('@/components/ui/charts').then((m) => m.BarChart));
const AreaChart = dynamic(() => import('@/components/ui/charts').then((m) => m.AreaChart));
const DonutChart = dynamic(() => import('@/components/ui/charts').then((m) => m.DonutChart));
const HBarList = dynamic(() => import('@/components/ui/charts').then((m) => m.HBarList));

export const metadata = { title: 'Painel' };

interface Ctx {
  storeId: string;
  role: Role;
  period: ResolvedPeriod;
  filters: DashboardFilters;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<PeriodParams & { top?: string }>;
}) {
  const profile = await requireProfile('dashboard');
  const sp = await searchParams;
  const period = resolvePeriod(sp, 'mes');
  const filters: DashboardFilters = {
    seller: sp.vendedora || null,
    channel: sp.canal === 'pdv' || sp.canal === 'whatsapp' ? sp.canal : null,
    category: sp.categoria || null,
    collection: sp.colecao || null,
  };
  const ctx: Ctx = { storeId: profile.store_id, role: profile.role as Role, period, filters };
  const [cfg, sellers] = await Promise.all([storeConfig(profile.store_id), storeSellers(profile.store_id)]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PeriodPicker
          preset={period.preset}
          compare={period.compare}
          range={period.range}
          cmp={period.cmp}
          filters={{ sellers, categories: cfg.categories, collections: cfg.collections }}
        />
        <LiveRefresh />
      </div>
      <p className="-mt-2 type-caption text-fg-muted">
        {period.label} <span className="mx-1">•</span> comparando com {period.cmpLabel}
      </p>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-5 xl:col-span-4">
          <Suspense fallback={<CardSkeleton tall />}>
            <HeroSection ctx={ctx} />
          </Suspense>
        </div>
        <div className="col-span-12 lg:col-span-7 xl:col-span-4">
          <Suspense fallback={<CardSkeleton lines={5} />}>
            <GoalSection
              ctx={ctx}
              holidays={cfg.holidays}
              weekdays={cfg.settings?.working_weekdays ?? [1, 2, 3, 4, 5, 6]}
            />
          </Suspense>
        </div>
        <div className="col-span-12 xl:col-span-4">
          <Suspense fallback={<CardSkeleton lines={5} />}>
            <AttentionSection ctx={ctx} />
          </Suspense>
        </div>
        <div className="col-span-12">
          <Suspense
            fallback={
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <CardSkeleton key={i} lines={1} />
                ))}
              </div>
            }
          >
            <KpiSection ctx={ctx} />
          </Suspense>
        </div>
        <Suspense fallback={<CardSkeleton tall className="col-span-12" />}>
          <SeriesSection ctx={ctx} />
        </Suspense>
        <Suspense fallback={<CardSkeleton tall className="col-span-12" />}>
          <BreakdownSection ctx={ctx} />
        </Suspense>
        <Suspense fallback={<CardSkeleton lines={8} className="col-span-12 lg:col-span-7" />}>
          <TopSection ctx={ctx} top={sp.top} sp={sp as Record<string, string | undefined>} />
        </Suspense>
        <Suspense fallback={<CardSkeleton lines={6} className="col-span-12 lg:col-span-5" />}>
          <RankingSection ctx={ctx} />
        </Suspense>
        <Suspense fallback={<CardSkeleton lines={6} className="col-span-12" />}>
          <StockSection ctx={ctx} />
        </Suspense>
      </div>
    </div>
  );
}

async function HeroSection({ ctx }: { ctx: Ctx }) {
  const k = await kpisFor(ctx.storeId, ctx.period, ctx.filters);
  return (
    <HeroRevenue
      cur={k.current}
      prev={k.previous}
      cmpLabel={ctx.period.compare === 'ano_anterior' ? 'ano anterior' : 'período anterior'}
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
  );
}

async function GoalSection({
  ctx,
  holidays,
  weekdays,
}: {
  ctx: Ctx;
  holidays: string[];
  weekdays: number[];
}) {
  const goal = await loadGoal(
    ctx.storeId,
    ctx.filters.seller ?? null,
    { workingWeekdays: weekdays, holidays },
    ctx.filters.channel,
  );
  return (
    <GoalCard g={goal} title={ctx.filters.seller ? 'Meta da vendedora (mês)' : 'Andamento da meta (mês)'} />
  );
}

async function KpiSection({ ctx }: { ctx: Ctx }) {
  const k = await kpisFor(ctx.storeId, ctx.period, ctx.filters);
  return <KpiGrid cur={k.current} prev={k.previous} showMargin={can(ctx.role, 'margin')} />;
}

async function AttentionSection({ ctx }: { ctx: Ctx }) {
  const att = await loadAttention(ctx.storeId);
  const items = [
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
    <Card id="atencao" title="Atenção hoje" className="h-full">
      <ul className="flex flex-col gap-1">
        {items.map((a) => {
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
  );
}

async function SeriesSection({ ctx }: { ctx: Ctx }) {
  const series = await loadSeries(ctx.storeId, ctx.period, ctx.filters);
  const p = ctx.period;
  return (
    <>
      <Card
        title={
          p.bucket === 'hour' ? 'Vendas por hora' : p.bucket === 'month' ? 'Vendas por mês' : 'Vendas por dia'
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
        subtitle={`Atual × ${p.compare === 'ano_anterior' ? 'ano anterior' : 'anterior'}`}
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
    </>
  );
}

async function BreakdownSection({ ctx }: { ctx: Ctx }) {
  const [br, k] = await Promise.all([
    breakdownsFor(ctx.storeId, ctx.period, ctx.filters),
    kpisFor(ctx.storeId, ctx.period, ctx.filters),
  ]);
  return (
    <>
      <Card title="Vendas por categoria" className="col-span-12 md:col-span-6 xl:col-span-4">
        <DonutChart
          segments={br.categories}
          valueFormat="cents"
          centerLabel="Total"
          centerValue={`R$ ${formatBRLCompact(k.current.revenue_cents)}`}
        />
      </Card>
      <Card title="Tamanhos mais vendidos" className="col-span-12 md:col-span-6 xl:col-span-4">
        <HBarList items={br.sizes.slice(0, 7)} valueFormat="pcs" />
      </Card>
      <Card title="Lavagens mais vendidas" className="col-span-12 md:col-span-6 xl:col-span-4">
        <HBarList items={br.washes.slice(0, 7)} valueFormat="pcs" color="var(--chart-3)" />
      </Card>
    </>
  );
}

async function TopSection({
  ctx,
  top,
  sp,
}: {
  ctx: Ctx;
  top?: string;
  sp: Record<string, string | undefined>;
}) {
  const br = await breakdownsFor(ctx.storeId, ctx.period, ctx.filters);
  const list = top === 'qty' ? br.topQty : br.topRevenue;
  const href = (v: string) => {
    const p = new URLSearchParams(Object.entries(sp).filter(([, x]) => x) as [string, string][]);
    p.set('top', v);
    return `/painel?${p}`;
  };
  return (
    <Card
      title="Top produtos"
      className="col-span-12 lg:col-span-7"
      action={
        <div className="flex gap-1 rounded-pill bg-neutral-150 p-0.75">
          <Link
            href={href('revenue')}
            scroll={false}
            className={`rounded-pill px-3 py-1 text-xs no-underline hover:no-underline ${top !== 'qty' ? 'bg-card font-semibold text-fg shadow-glass' : 'text-fg-muted'}`}
          >
            Por valor
          </Link>
          <Link
            href={href('qty')}
            scroll={false}
            className={`rounded-pill px-3 py-1 text-xs no-underline hover:no-underline ${top === 'qty' ? 'bg-card font-semibold text-fg shadow-glass' : 'text-fg-muted'}`}
          >
            Por peças
          </Link>
        </div>
      }
    >
      <ol className="flex flex-col gap-2">
        {list.map((p, i) => (
          <li key={p.product_id}>
            <Link
              href={`/produtos/${p.product_id}`}
              className="flex items-center gap-3 rounded-md p-1 no-underline hover:bg-neutral-25 hover:no-underline"
            >
              <span className="w-5 text-center font-mono text-xs text-fg-muted">{i + 1}</span>
              <span className="size-10 flex-none overflow-hidden rounded-sm bg-neutral-100">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" loading="lazy" className="size-full object-cover" />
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
        {!list.length && (
          <li className="py-6 text-center type-caption text-fg-muted">Sem vendas no período.</li>
        )}
      </ol>
    </Card>
  );
}

async function RankingSection({ ctx }: { ctx: Ctx }) {
  const ranking = await loadRanking(ctx.storeId, ctx.period);
  return (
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
  );
}

async function StockSection({ ctx }: { ctx: Ctx }) {
  const [stock, k] = await Promise.all([
    loadStockWatch(ctx.storeId),
    kpisFor(ctx.storeId, ctx.period, ctx.filters),
  ]);
  return (
    <>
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
                <span className="font-mono text-xs text-fg-muted">{a.ref}</span> {a.name} · {a.color} {a.size}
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
      <p className="col-span-12 type-caption text-fg-subtle">
        Valor vendido = mercadoria paga no período (sem frete), descontos aplicados, cancelamentos excluídos.
        Fuso: São Paulo. Frete no período: {formatBRL(k.current.shipping_cents)}.
      </p>
    </>
  );
}
