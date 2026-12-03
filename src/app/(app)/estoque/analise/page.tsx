import { Badge, Card, DataTable, DonutChart, Money } from '@/components/ui';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { formatBRL } from '@/lib/money';

export const metadata = { title: 'Análise de estoque' };

export default async function StockAnalysis() {
  const profile = await requireProfile('stock.move');
  const supabase = await createClient();
  const [{ data: abc }, { data: perf }, { data: settings }, { data: alerts }] = await Promise.all([
    supabase.from('v_abc_curve').select('*').order('revenue_cents', { ascending: false }),
    supabase.from('v_product_performance').select('*').eq('active', true),
    supabase.from('settings').select('stale_product_days').eq('store_id', profile.store_id).maybeSingle(),
    supabase.from('v_stock_alerts').select('product_id, ref, name, suggested_qty'),
  ]);
  const staleDays = settings?.stale_product_days ?? 45;
  const stale = (perf ?? [])
    .filter((p) => Number(p.days_since_last_sale) >= staleDays && Number(p.on_hand) > 0)
    .sort((a, b) => Number(b.days_since_last_sale) - Number(a.days_since_last_sale));
  const turnover = [...(perf ?? [])].sort((a, b) => Number(b.turnover_90d) - Number(a.turnover_90d));
  const classes = ['A', 'B', 'C'].map((c) => ({
    label: `Classe ${c}`,
    value: (abc ?? []).filter((x) => x.abc_class === c).reduce((s, x) => s + Number(x.revenue_cents), 0),
  }));
  const restock = new Map<string, { ref: string; name: string; qty: number }>();
  for (const a of alerts ?? []) {
    const cur = restock.get(a.product_id!) ?? { ref: a.ref!, name: a.name!, qty: 0 };
    cur.qty += Number(a.suggested_qty);
    restock.set(a.product_id!, cur);
  }
  const restockRows = [...restock.entries()]
    .map(([id, v]) => ({ id, ...v }))
    .filter((r) => r.qty > 0)
    .sort((a, b) => b.qty - a.qty);
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card title="Curva ABC (90 dias)" subtitle="A = 80% do faturamento">
        <DonutChart
          segments={classes}
          formatValue={(v) => formatBRL(v)}
          centerLabel="Produtos"
          centerValue={String(abc?.length ?? 0)}
        />
      </Card>
      <Card
        title="Sugestão de reposição / produção"
        subtitle="Cobre 30 dias de venda + mínimo"
        className="lg:col-span-2"
        padded={false}
        bodyClassName="px-4 pb-4"
      >
        <DataTable
          dense
          rows={restockRows}
          emptyText="Nada a repor agora."
          columns={[
            { key: 'ref', label: 'REF', render: (r) => <span className="font-mono text-xs">{r.ref}</span> },
            { key: 'name', label: 'Produto' },
            { key: 'qty', label: 'Repor (peças)', align: 'right', render: (r) => <b>{r.qty}</b> },
          ]}
        />
      </Card>
      <Card title="Classificação ABC" className="lg:col-span-2" padded={false} bodyClassName="px-4 pb-4">
        <DataTable
          dense
          rows={(abc ?? []).map((a) => ({ ...a, id: a.product_id! }))}
          columns={[
            {
              key: 'abc_class',
              label: 'Classe',
              render: (a) => (
                <Badge
                  tone={a.abc_class === 'A' ? 'success' : a.abc_class === 'B' ? 'info' : 'neutral'}
                  dot={false}
                >
                  {a.abc_class}
                </Badge>
              ),
            },
            { key: 'ref', label: 'Produto', render: (a) => `${a.ref} ${a.name}` },
            { key: 'qty', label: 'Peças', align: 'right' },
            {
              key: 'revenue_cents',
              label: 'Faturamento',
              align: 'right',
              render: (a) => <Money cents={Number(a.revenue_cents)} />,
            },
            {
              key: 'share_pct',
              label: 'Part.',
              align: 'right',
              render: (a) => `${Number(a.share_pct).toLocaleString('pt-BR')}%`,
            },
          ]}
        />
      </Card>
      <Card title={`Produtos parados (+${staleDays} dias)`} padded={false} bodyClassName="px-4 pb-4">
        <DataTable
          dense
          minWidth={0}
          rows={stale.map((s) => ({ ...s, id: s.product_id! }))}
          emptyText="Nenhum produto parado."
          columns={[
            { key: 'ref', label: 'Produto', render: (s) => `${s.ref} ${s.name}` },
            { key: 'on_hand', label: 'Estoque', align: 'right' },
            { key: 'days_since_last_sale', label: 'Dias', align: 'right' },
          ]}
        />
      </Card>
      <Card
        title="Giro (90 dias)"
        subtitle="Peças vendidas ÷ estoque atual"
        className="lg:col-span-3"
        padded={false}
        bodyClassName="px-4 pb-4"
      >
        <DataTable
          dense
          rows={turnover.map((t) => ({ ...t, id: t.product_id! }))}
          columns={[
            { key: 'ref', label: 'Produto', render: (t) => `${t.ref} ${t.name}` },
            { key: 'qty_90d', label: 'Vendidas 90d', align: 'right' },
            { key: 'on_hand', label: 'Estoque', align: 'right' },
            {
              key: 'turnover_90d',
              label: 'Giro',
              align: 'right',
              render: (t) => `${Number(t.turnover_90d).toLocaleString('pt-BR')}×`,
            },
            {
              key: 'coverage_days',
              label: 'Cobertura',
              align: 'right',
              render: (t) =>
                t.coverage_days === null ? '—' : `${Number(t.coverage_days).toLocaleString('pt-BR')} dias`,
            },
          ]}
        />
      </Card>
    </div>
  );
}
