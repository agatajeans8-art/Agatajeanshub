import { ArrowDownUp, ChartColumn, ClipboardCheck, PackageCheck } from 'lucide-react';
import { Badge, ButtonLink, Card, DataTable, Pagination, StatCard, Tabs, pageParams } from '@/components/ui';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { can, type Role } from '@/lib/roles';
import { formatDateTimeBR } from '@/lib/dates';
import { formatInt } from '@/lib/money';
import { ALERT_LABELS, MOVEMENT_LABELS, type MovementType } from '@/lib/stock';

export const metadata = { title: 'Estoque' };

export default async function StockPage({
  searchParams,
}: {
  searchParams: Promise<{ aba?: string; q?: string; pagina?: string }>;
}) {
  const profile = await requireProfile('stock.view');
  const role = profile.role as Role;
  const sp = await searchParams;
  const tab = sp.aba ?? 'alertas';
  const supabase = await createClient();
  const canMove = can(role, 'stock.move');

  // totais, alertas e a aba ativa numa única rodada em paralelo (sem cascata)
  const { page, from, to } = pageParams(sp.pagina);
  const [
    { data: perf },
    { data: alerts, count: alertsCount },
    { count: outCount },
    { count: criticalCount },
    tabContent,
  ] = await Promise.all([
    supabase.from('v_product_performance').select('on_hand, reserved, available').eq('active', true),
    // só as colunas exibidas, 50 por página (antes: 300 linhas com todas as colunas = 353 KB)
    supabase
      .from('v_stock_alerts')
      .select(
        'variant_id, ref, name, color, size, level, available, min_stock, avg_daily, coverage_days, suggested_qty',
        { count: 'exact' },
      )
      .order('available')
      .range(tab === 'alertas' ? from : 0, tab === 'alertas' ? to : 0),
    supabase
      .from('v_stock_alerts')
      .select('variant_id', { count: 'exact', head: true })
      .eq('level', 'esgotado'),
    supabase
      .from('v_stock_alerts')
      .select('variant_id', { count: 'exact', head: true })
      .eq('level', 'critico'),
    tab === 'saldo'
      ? BalanceTab({ q: sp.q, sp })
      : tab === 'historico'
        ? HistoryTab({ sp })
        : Promise.resolve(null),
  ]);
  const totals = (perf ?? []).reduce<{ on_hand: number; reserved: number; available: number }>(
    (s, p) => ({
      on_hand: s.on_hand + Number(p.on_hand),
      reserved: s.reserved + Number(p.reserved),
      available: s.available + Number(p.available),
    }),
    { on_hand: 0, reserved: 0, available: 0 },
  );
  const out = outCount ?? 0;
  const critical = criticalCount ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          variant="card"
          label="Peças em estoque"
          value={formatInt(totals.on_hand)}
          icon={PackageCheck}
        />
        <StatCard
          variant="card"
          label="Reservadas"
          value={formatInt(totals.reserved)}
          caption="Pedidos aguardando pagamento"
        />
        <StatCard variant="card" label="Disponíveis" value={formatInt(totals.available)} />
        <StatCard
          variant="card"
          label="Alertas"
          value={formatInt(out + critical)}
          caption={`${out} esgotadas · ${critical} abaixo do mínimo`}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={tab}
          items={[
            {
              id: 'alertas',
              label: 'Produto acabando',
              count: alertsCount ?? 0,
              href: '/estoque?aba=alertas',
            },
            { id: 'saldo', label: 'Saldo por variação', href: '/estoque?aba=saldo' },
            ...(canMove || can(role, 'dashboard')
              ? [{ id: 'historico', label: 'Movimentações', href: '/estoque?aba=historico' }]
              : []),
          ]}
        />
        {canMove && (
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/estoque/analise" variant="secondary" iconLeft={ChartColumn}>
              Análise
            </ButtonLink>
            <ButtonLink href="/estoque/inventario" variant="secondary" iconLeft={ClipboardCheck}>
              Inventário
            </ButtonLink>
            <ButtonLink href="/estoque/movimentar" iconLeft={ArrowDownUp}>
              Entrada / saída
            </ButtonLink>
          </div>
        )}
      </div>
      {tab === 'alertas' && (
        <Card padded={false} className="p-4">
          <DataTable
            dense
            emptyText="Nenhum produto acabando. Tudo certo por aqui."
            rows={(alerts ?? []).map((a) => ({ ...a, id: a.variant_id! }))}
            columns={[
              {
                key: 'ref',
                label: 'Produto',
                render: (a) => (
                  <div className="flex flex-col">
                    <span className="font-medium">
                      <span className="font-mono text-xs text-fg-muted">{a.ref}</span> {a.name}
                    </span>
                    <span className="type-caption text-fg-muted">
                      {a.color} · {a.size}
                    </span>
                  </div>
                ),
              },
              {
                key: 'level',
                label: 'Situação',
                render: (a) => (
                  <Badge tone={ALERT_LABELS[a.level!]?.tone ?? 'neutral'}>
                    {ALERT_LABELS[a.level!]?.label ?? a.level}
                  </Badge>
                ),
              },
              { key: 'available', label: 'Disp.', align: 'right' },
              { key: 'min_stock', label: 'Mínimo', align: 'right', hideOnMobile: true },
              {
                key: 'avg_daily',
                label: 'Venda/dia',
                align: 'right',
                hideOnMobile: true,
                render: (a) => Number(a.avg_daily).toLocaleString('pt-BR'),
              },
              {
                key: 'coverage_days',
                label: 'Cobertura',
                align: 'right',
                render: (a) =>
                  a.coverage_days === null ? '—' : `${Number(a.coverage_days).toLocaleString('pt-BR')} dias`,
              },
              {
                key: 'suggested_qty',
                label: 'Repor',
                align: 'right',
                render: (a) => <b>{a.suggested_qty}</b>,
              },
            ]}
          />
          <div className="mt-3">
            <Pagination page={page} total={alertsCount ?? 0} path="/estoque" params={sp} />
          </div>
        </Card>
      )}
      {tabContent}
    </div>
  );
}

async function BalanceTab({ q, sp }: { q?: string; sp: Record<string, string | undefined> }) {
  const supabase = await createClient();
  const { page, from, to } = pageParams(sp.pagina);
  let query = supabase
    .from('product_variants')
    .select(
      'id, sku, color, size, min_stock, products!inner(ref, name, active), stock_balances(on_hand, reserved, available)',
      { count: 'exact' },
    )
    .eq('active', true)
    .eq('products.active', true)
    .order('sku')
    .range(from, to);
  if (q) query = query.or(`sku.ilike.%${q.replace(/[%,]/g, '')}%,ean.eq.${q.replace(/\D/g, '') || '0'}`);
  const { data, count } = await query;
  const rows = (data ?? []).map((v) => {
    const b = (v.stock_balances as unknown as {
      on_hand: number;
      reserved: number;
      available: number;
    } | null) ?? { on_hand: 0, reserved: 0, available: 0 };
    const p = v.products as unknown as { ref: string; name: string };
    return {
      id: v.id,
      sku: v.sku,
      color: v.color,
      size: v.size,
      min_stock: v.min_stock,
      ref: p.ref,
      name: p.name,
      ...b,
    };
  });
  return (
    <Card padded={false} className="p-4">
      <form className="mb-3">
        <input type="hidden" name="aba" value="saldo" />
        <input
          name="q"
          defaultValue={q}
          placeholder="Filtrar por SKU ou EAN e tecle Enter"
          className="h-10 w-full max-w-sm rounded-control border border-line-strong bg-card px-3 font-body text-md outline-none focus:border-line-focus"
        />
      </form>
      <DataTable
        dense
        rows={rows}
        columns={[
          { key: 'sku', label: 'SKU', render: (r) => <span className="font-mono text-xs">{r.sku}</span> },
          { key: 'name', label: 'Produto', hideOnMobile: true, render: (r) => `${r.ref} ${r.name}` },
          { key: 'color', label: 'Cor' },
          { key: 'size', label: 'Tam.', align: 'center' },
          { key: 'on_hand', label: 'Físico', align: 'right' },
          { key: 'reserved', label: 'Reserv.', align: 'right' },
          {
            key: 'available',
            label: 'Disp.',
            align: 'right',
            render: (r) => (
              <Badge
                tone={r.available <= 0 ? 'danger' : r.available <= r.min_stock ? 'warning' : 'neutral'}
                dot={false}
                size="sm"
              >
                {r.available}
              </Badge>
            ),
          },
        ]}
      />
      <div className="mt-3">
        <Pagination page={page} total={count ?? 0} path="/estoque" params={sp} />
      </div>
    </Card>
  );
}

async function HistoryTab({ sp }: { sp: Record<string, string | undefined> }) {
  const supabase = await createClient();
  const { page, from, to } = pageParams(sp.pagina);
  const { data, count } = await supabase
    .from('stock_movements')
    .select('id, type, qty, reference, note, created_at, product_variants(sku), profiles(full_name)', {
      count: 'exact',
    })
    .order('created_at', { ascending: false })
    .range(from, to);
  const rows = (data ?? []).map((m) => ({
    id: m.id,
    type: m.type as MovementType,
    qty: m.qty,
    reference: m.reference,
    note: m.note,
    created_at: m.created_at,
    sku: (m.product_variants as unknown as { sku: string } | null)?.sku ?? '',
    user: (m.profiles as unknown as { full_name: string } | null)?.full_name ?? '—',
  }));
  return (
    <Card padded={false} className="p-4">
      <DataTable
        dense
        rows={rows}
        columns={[
          { key: 'created_at', label: 'Data', render: (m) => formatDateTimeBR(m.created_at) },
          {
            key: 'type',
            label: 'Tipo',
            render: (m) => <Badge tone={m.qty > 0 ? 'success' : 'neutral'}>{MOVEMENT_LABELS[m.type]}</Badge>,
          },
          { key: 'sku', label: 'SKU', render: (m) => <span className="font-mono text-xs">{m.sku}</span> },
          {
            key: 'qty',
            label: 'Qtd.',
            align: 'right',
            render: (m) => (
              <span className={m.qty > 0 ? 'text-positive' : ''}>{m.qty > 0 ? `+${m.qty}` : m.qty}</span>
            ),
          },
          { key: 'reference', label: 'Origem', hideOnMobile: true, render: (m) => m.reference ?? '—' },
          { key: 'user', label: 'Usuário', hideOnMobile: true },
        ]}
      />
      <div className="mt-3">
        <Pagination page={page} total={count ?? 0} path="/estoque" params={sp} />
      </div>
    </Card>
  );
}
