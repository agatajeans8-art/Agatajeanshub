import { CircleCheck, CircleX, Clock, MinusCircle } from 'lucide-react';
import {
  AreaChart,
  Badge,
  Card,
  DataTable,
  Money,
  Pagination,
  StatCard,
  Tabs,
  pageParams,
} from '@/components/ui';
import { storeSellers } from '@/lib/store-cache';
import { PeriodPicker } from '@/components/dashboard/period-picker';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { resolvePeriod, type PeriodParams } from '@/lib/period';
import { formatBRL, formatInt } from '@/lib/money';
import { formatDateTimeBR, shortDayLabel, startOfMonth } from '@/lib/dates';
import { env } from '@/lib/env';
import { RetryButton, SpendEditor, TrackedLink } from './marketing-client';

export const metadata = { title: 'Marketing' };
export const dynamic = 'force-dynamic';

const ST = {
  sent: { label: 'Enviado', tone: 'success' as const, icon: CircleCheck },
  pending: { label: 'Na fila', tone: 'info' as const, icon: Clock },
  failed: { label: 'Falhou', tone: 'danger' as const, icon: CircleX },
  skipped: { label: 'Ignorado', tone: 'neutral' as const, icon: MinusCircle },
};

export default async function MarketingPage({
  searchParams,
}: {
  searchParams: Promise<PeriodParams & { eventos?: string; pagina?: string }>;
}) {
  const profile = await requireProfile('marketing');
  const sp = await searchParams;
  const period = resolvePeriod(sp, 'mes');
  const supabase = await createClient();
  const evFilter = sp.eventos ?? 'todos';
  const { page, from, to } = pageParams(sp.pagina);
  let evq = supabase
    .from('meta_events_queue')
    .select(
      'id, event_name, status, attempts, last_error, created_at, sent_at, value_cents, test_mode, customers(name, trade_name)',
      { count: 'exact' },
    )
    .order('created_at', { ascending: false })
    .range(from, to);
  if (evFilter !== 'todos') evq = evq.eq('status', evFilter);
  // contagens no banco (head + count) em vez de baixar todas as linhas de 30 dias
  const since30 = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const countBy = (st: string) =>
    supabase
      .from('meta_events_queue')
      .select('id', { count: 'exact', head: true })
      .eq('status', st)
      .gte('created_at', since30);
  const [
    { data: summary },
    { data: leads },
    { data: events, count: eventsTotal },
    sent,
    pend,
    failed,
    skipped,
    sellers,
  ] = await Promise.all([
    supabase.rpc('marketing_summary', {
      p_store: profile.store_id,
      p_from: period.range.from,
      p_to: period.range.to,
    }),
    supabase.rpc('leads_per_day', {
      p_store: profile.store_id,
      p_from: period.range.from,
      p_to: period.range.to,
    }),
    evq,
    countBy('sent'),
    countBy('pending'),
    countBy('failed'),
    countBy('skipped'),
    storeSellers(profile.store_id),
  ]);
  const rows = summary ?? [];
  const tot = rows.reduce(
    (a, r) => ({
      leads: a.leads + Number(r.leads),
      buyers: a.buyers + Number(r.buyers),
      orders: a.orders + Number(r.orders),
      revenue: a.revenue + Number(r.revenue_cents),
      spend: a.spend + Number(r.spend_cents),
    }),
    { leads: 0, buyers: 0, orders: 0, revenue: 0, spend: 0 },
  );
  const counts: Record<string, number> = {
    sent: sent.count ?? 0,
    pending: pend.count ?? 0,
    failed: failed.count ?? 0,
    skipped: skipped.count ?? 0,
  };
  const c = (s: string) => counts[s] ?? 0;
  const configured = Boolean(
    process.env.META_CAPI_ACCESS_TOKEN && (process.env.META_PIXEL_ID || process.env.META_WABA_ID),
  );
  const month = startOfMonth(period.range.to);
  return (
    <div className="flex flex-col gap-4">
      <PeriodPicker preset={period.preset} compare={period.compare} range={period.range} cmp={period.cmp} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard variant="card" label="Leads de anúncio" value={formatInt(tot.leads)} />
        <StatCard
          variant="card"
          label="Compradoras de anúncio"
          value={formatInt(tot.buyers)}
          caption={
            tot.leads
              ? `${((tot.buyers / tot.leads) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% lead → compra`
              : undefined
          }
        />
        <StatCard
          variant="card"
          label="Faturamento atribuído"
          value={formatBRL(tot.revenue)}
          caption={`${formatInt(tot.orders)} pedidos`}
        />
        <StatCard
          variant="card"
          label="Custo por venda"
          value={tot.orders && tot.spend ? formatBRL(Math.round(tot.spend / tot.orders)) : '—'}
          caption={`Investido: ${formatBRL(tot.spend)}`}
        />
        <StatCard
          variant="card"
          label="ROAS"
          value={
            tot.spend
              ? `${(tot.revenue / tot.spend).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}×`
              : '—'
          }
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Leads e compradoras por dia" className="lg:col-span-2">
          <AreaChart
            data={(leads ?? []).map((l) => Number(l.leads))}
            compare={(leads ?? []).map((l) => Number(l.buyers))}
            seriesLabel="Leads"
            compareLabel="Compradoras"
            labels={(leads ?? []).map((l) => shortDayLabel(l.day))}
            height={200}
          />
        </Card>
        <Card
          title="Conversions API"
          subtitle={
            configured
              ? `Ativa · Graph ${process.env.META_GRAPH_API_VERSION || 'v27.0'}`
              : 'Modo de teste: falta configurar o token'
          }
        >
          <div className="flex flex-col gap-2 text-sm">
            <Badge tone={configured ? 'success' : 'warning'}>
              {configured ? 'Configurada' : 'Não configurada'}
            </Badge>
            {process.env.META_TEST_EVENT_CODE && <Badge tone="info">Test event code ativo</Badge>}
            <ul className="mt-2 flex flex-col gap-1">
              <li className="flex justify-between">
                <span className="text-fg-muted">Enviados (30 dias)</span>
                <b>{c('sent')}</b>
              </li>
              <li className="flex justify-between">
                <span className="text-fg-muted">Na fila</span>
                <b>{c('pending')}</b>
              </li>
              <li className="flex justify-between">
                <span className="text-fg-muted">Falhas</span>
                <b className={c('failed') ? 'text-negative' : ''}>{c('failed')}</b>
              </li>
              <li className="flex justify-between">
                <span className="text-fg-muted">Ignorados (sem consentimento/config.)</span>
                <b>{c('skipped')}</b>
              </li>
            </ul>
            {!configured && (
              <p className="mt-2 type-caption text-fg-muted">
                Preencha META_PIXEL_ID, META_CAPI_ACCESS_TOKEN e META_WABA_ID (ver PENDENCIAS.md). Até lá, os
                eventos ficam registrados e são marcados como ignorados.
              </p>
            )}
          </div>
        </Card>
      </div>
      <Card
        title="Campanhas"
        subtitle="Investimento informado manualmente por mês (Marketing API numa fase futura)."
        padded={false}
        bodyClassName="px-4 pb-4"
      >
        <DataTable
          minWidth={860}
          rows={rows.map((r) => ({ ...r, id: r.campaign }))}
          emptyText="Sem leads ou vendas de anúncio no período."
          columns={[
            {
              key: 'campaign',
              label: 'Campanha',
              wrap: true,
              render: (r) => <b className="font-semibold">{r.campaign}</b>,
            },
            { key: 'leads', label: 'Leads', align: 'right' },
            { key: 'buyers', label: 'Compradoras', align: 'right' },
            { key: 'orders', label: 'Pedidos', align: 'right' },
            {
              key: 'revenue_cents',
              label: 'Faturamento',
              align: 'right',
              render: (r) => <Money cents={r.revenue_cents} />,
            },
            {
              key: 'spend_cents',
              label: `Investimento (${month.slice(5, 7)}/${month.slice(0, 4)})`,
              render: (r) => (
                <SpendEditor campaign={r.campaign} month={month} cents={Number(r.spend_cents)} />
              ),
            },
            {
              key: 'cost_per_sale_cents',
              label: 'Custo/venda',
              align: 'right',
              render: (r) => (r.cost_per_sale_cents ? formatBRL(r.cost_per_sale_cents) : '—'),
            },
            {
              key: 'roas',
              label: 'ROAS',
              align: 'right',
              render: (r) =>
                r.roas ? (
                  <Badge
                    tone={Number(r.roas) >= 3 ? 'success' : Number(r.roas) >= 1 ? 'warning' : 'danger'}
                    dot={false}
                  >
                    {Number(r.roas).toLocaleString('pt-BR')}×
                  </Badge>
                ) : (
                  '—'
                ),
            },
            {
              key: 'lead_to_purchase_pct',
              label: 'Lead → compra',
              align: 'right',
              render: (r) =>
                r.lead_to_purchase_pct !== null
                  ? `${Number(r.lead_to_purchase_pct).toLocaleString('pt-BR')}%`
                  : '—',
            },
          ]}
        />
      </Card>
      <Card
        title="Eventos enviados ao Meta"
        padded={false}
        bodyClassName="px-4 pb-4"
        action={
          <Tabs
            value={evFilter}
            items={['todos', 'sent', 'pending', 'failed', 'skipped'].map((s) => ({
              id: s,
              label: s === 'todos' ? 'Todos' : ST[s as keyof typeof ST].label,
              href: `/marketing?eventos=${s}`,
            }))}
          />
        }
      >
        <DataTable
          dense
          rows={(events ?? []).map((e) => ({
            ...e,
            customer: e.customers as unknown as { name: string; trade_name: string | null } | null,
          }))}
          columns={[
            { key: 'created_at', label: 'Criado', render: (e) => formatDateTimeBR(e.created_at) },
            {
              key: 'event_name',
              label: 'Evento',
              render: (e) => <span className="font-mono text-xs">{e.event_name}</span>,
            },
            {
              key: 'customer',
              label: 'Cliente',
              render: (e) => e.customer?.trade_name || e.customer?.name || '—',
            },
            {
              key: 'value_cents',
              label: 'Valor',
              align: 'right',
              render: (e) => (e.value_cents ? formatBRL(e.value_cents) : '—'),
            },
            {
              key: 'status',
              label: 'Status',
              render: (e) => (
                <Badge tone={ST[e.status as keyof typeof ST].tone}>
                  {ST[e.status as keyof typeof ST].label}
                  {e.test_mode ? ' (teste)' : ''}
                </Badge>
              ),
            },
            { key: 'attempts', label: 'Tent.', align: 'right', hideOnMobile: true },
            {
              key: 'last_error',
              label: 'Detalhe',
              wrap: true,
              hideOnMobile: true,
              render: (e) => (
                <span className="type-caption text-fg-muted">
                  {e.last_error ?? (e.sent_at ? `Enviado ${formatDateTimeBR(e.sent_at)}` : '')}
                </span>
              ),
            },
            {
              key: 'retry',
              label: '',
              render: (e) =>
                e.status === 'failed' || e.status === 'skipped' ? <RetryButton id={e.id} /> : null,
            },
          ]}
        />
        <div className="mt-3">
          <Pagination
            page={page}
            total={eventsTotal ?? 0}
            path="/marketing"
            params={sp as Record<string, string | undefined>}
          />
        </div>
      </Card>
      <TrackedLink siteUrl={env.siteUrl} sellers={sellers} />
    </div>
  );
}
