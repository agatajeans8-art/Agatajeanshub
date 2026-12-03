import 'server-only';
import { createClient } from '@/lib/supabase/server';
import {
  addDays,
  eachDay,
  endOfMonth,
  shortDayLabel,
  startOfMonth,
  today,
  type BusinessCalendar,
} from '@/lib/dates';
import { goalProgress } from '@/lib/goals';
import type { ResolvedPeriod } from '@/lib/period';

export interface Kpis {
  revenue_cents: number;
  orders: number;
  pieces: number;
  avg_ticket_cents: number;
  pa: number;
  new_customers: number;
  recurring_customers: number;
  active_customers: number;
  shipping_cents: number;
  commission_cents: number;
  canceled_orders: number;
  canceled_cents: number;
  margin_cents: number | null;
  margin_pct: number | null;
}

export interface DashboardFilters {
  seller?: string | null;
  channel?: 'pdv' | 'whatsapp' | null;
  category?: string | null;
  collection?: string | null;
}

const num = (v: unknown) => Number(v ?? 0);

export async function loadCalendar(storeId: string): Promise<BusinessCalendar> {
  const supabase = await createClient();
  const [{ data: s }, { data: h }] = await Promise.all([
    supabase.from('settings').select('working_weekdays').eq('store_id', storeId).maybeSingle(),
    supabase.from('holidays').select('day'),
  ]);
  return {
    workingWeekdays: s?.working_weekdays ?? [1, 2, 3, 4, 5, 6],
    holidays: (h ?? []).map((x) => x.day),
  };
}

export async function loadKpis(storeId: string, p: ResolvedPeriod, f: DashboardFilters) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('kpi_summary', {
    p_store: storeId,
    p_from: p.range.from,
    p_to: p.range.to,
    p_compare_from: p.cmp.from,
    p_compare_to: p.cmp.to,
    p_seller: f.seller ?? undefined,
    p_channel: f.channel ?? undefined,
    p_category: f.category ?? undefined,
    p_collection: f.collection ?? undefined,
  });
  if (error) throw error;
  const d = data as unknown as { current: Kpis; previous: Kpis };
  return { current: d.current, previous: d.previous };
}

/** Séries para os gráficos: barras por canal e área atual × comparação. */
export async function loadSeries(storeId: string, p: ResolvedPeriod, f: DashboardFilters) {
  const supabase = await createClient();
  const args = {
    p_store: storeId,
    p_bucket: p.bucket,
    p_seller: f.seller ?? undefined,
    p_channel: f.channel ?? undefined,
  };
  const [{ data: cur }, { data: prev }] = await Promise.all([
    supabase.rpc('sales_series', { ...args, p_from: p.range.from, p_to: p.range.to }),
    supabase.rpc('sales_series', { ...args, p_from: p.cmp.from, p_to: p.cmp.to }),
  ]);
  let buckets: string[];
  let labels: string[];
  let cmpBuckets: string[];
  if (p.bucket === 'hour') {
    buckets = Array.from({ length: 14 }, (_, i) => String(i + 7).padStart(2, '0'));
    labels = buckets.map((h) => `${h}h`);
    cmpBuckets = buckets;
  } else if (p.bucket === 'month') {
    const months = new Set(eachDay(p.range).map((d) => d.slice(0, 7)));
    buckets = [...months];
    labels = buckets.map((m) => `${m.slice(5, 7)}/${m.slice(2, 4)}`);
    cmpBuckets = [...new Set(eachDay(p.cmp).map((d) => d.slice(0, 7)))];
  } else {
    buckets = eachDay(p.range);
    labels = buckets.map(shortDayLabel);
    cmpBuckets = eachDay(p.cmp);
  }
  const sum = (rows: typeof cur, b: string, ch?: string) =>
    (rows ?? [])
      .filter((r) => r.bucket === b && (!ch || r.channel === ch))
      .reduce((s, r) => s + num(r.revenue_cents), 0);
  return {
    bars: buckets.map((b, i) => ({
      label: labels[i]!,
      whatsapp: sum(cur, b, 'whatsapp') / 100,
      pdv: sum(cur, b, 'pdv') / 100,
    })),
    labels,
    current: buckets.map((b) => sum(cur, b) / 100),
    previous: buckets.map((_, i) => (cmpBuckets[i] ? sum(prev, cmpBuckets[i]!) / 100 : 0)),
  };
}

export async function loadBreakdowns(storeId: string, p: ResolvedPeriod, f: DashboardFilters) {
  const supabase = await createClient();
  const base = {
    p_store: storeId,
    p_from: p.range.from,
    p_to: p.range.to,
    p_seller: f.seller ?? undefined,
    p_channel: f.channel ?? undefined,
  };
  const [cat, size, wash, topQty, topRev] = await Promise.all([
    supabase.rpc('sales_breakdown', { ...base, p_dim: 'category', p_limit: 8 }),
    supabase.rpc('sales_breakdown', { ...base, p_dim: 'size', p_limit: 12 }),
    supabase.rpc('sales_breakdown', { ...base, p_dim: 'wash', p_limit: 8 }),
    supabase.rpc('top_products', { ...base, p_by: 'qty', p_limit: 8 }),
    supabase.rpc('top_products', { ...base, p_by: 'revenue', p_limit: 8 }),
  ]);
  return {
    categories: (cat.data ?? []).map((r) => ({ label: r.label, value: num(r.revenue_cents) })),
    sizes: (size.data ?? []).map((r) => ({ label: r.label, value: num(r.qty) })),
    washes: (wash.data ?? []).map((r) => ({ label: r.label, value: num(r.qty) })),
    topQty: topQty.data ?? [],
    topRevenue: topRev.data ?? [],
  };
}

export async function loadRanking(storeId: string, p: ResolvedPeriod) {
  const supabase = await createClient();
  const { data } = await supabase.rpc('seller_ranking', {
    p_store: storeId,
    p_from: p.range.from,
    p_to: p.range.to,
  });
  return data ?? [];
}

/** Meta do mês corrente (independe do período escolhido) com projeção por dias úteis. */
export async function loadGoal(
  storeId: string,
  sellerId: string | null,
  cal: BusinessCalendar,
  channel?: 'pdv' | 'whatsapp' | null,
) {
  const supabase = await createClient();
  const t = today();
  const month = startOfMonth(t);
  let gq = supabase.from('goals').select('amount_cents').eq('store_id', storeId).eq('month', month);
  gq = sellerId ? gq.eq('seller_id', sellerId) : gq.is('seller_id', null);
  const [{ data: g }, { data: k }] = await Promise.all([
    gq.maybeSingle(),
    supabase.rpc('kpi_period', {
      p_store: storeId,
      p_from: month,
      p_to: endOfMonth(t) < t ? endOfMonth(t) : t,
      p_seller: sellerId ?? undefined,
      p_channel: channel ?? undefined,
    }),
  ]);
  const sold = num((k as unknown as Kpis | null)?.revenue_cents);
  const goal = num(g?.amount_cents);
  return {
    ...goalProgress(goal, sold, t, cal),
    month,
    commission_cents: num((k as unknown as Kpis | null)?.commission_cents),
  };
}

export async function loadStockWatch(storeId: string) {
  const supabase = await createClient();
  const [{ data: alerts }, { data: perf }, { data: settings }] = await Promise.all([
    supabase
      .from('v_stock_alerts')
      .select('variant_id, product_id, ref, name, color, size, available, level, coverage_days')
      .in('level', ['esgotado', 'critico', 'cobertura'])
      .order('available')
      .limit(8),
    supabase
      .from('v_product_performance')
      .select('product_id, ref, name, on_hand, days_since_last_sale, cover_image_url')
      .eq('active', true)
      .gt('on_hand', 0)
      .order('days_since_last_sale', { ascending: false })
      .limit(8),
    supabase.from('settings').select('stale_product_days').eq('store_id', storeId).maybeSingle(),
  ]);
  const staleDays = settings?.stale_product_days ?? 45;
  return {
    alerts: alerts ?? [],
    stale: (perf ?? []).filter((p) => num(p.days_since_last_sale) >= staleDays),
    staleDays,
  };
}

export async function loadAttention(storeId: string) {
  const supabase = await createClient();
  const { data } = await supabase.rpc('attention_today', { p_store: storeId });
  return (data ?? {}) as Record<string, number>;
}

export function yesterday(): string {
  return addDays(today(), -1);
}
