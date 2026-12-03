import 'server-only';
import { unstable_cache } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { startOfMonth, today } from '@/lib/dates';

/**
 * Dados da loja que não mudam a cada segundo, em cache curto (60 s), por loja.
 * Leitura com service role apenas de dados da própria loja e somente para quem já passou pelo
 * requireProfile; invalidação imediata pela tag `store:<id>` quando algo é salvo em Configurações.
 */
export function storeConfig(storeId: string) {
  return unstable_cache(
    async () => {
      const sb = createAdminClient();
      const [settings, grids, categories, collections, holidays] = await Promise.all([
        sb.from('settings').select('*').eq('store_id', storeId).maybeSingle(),
        sb.from('size_grids').select('id, name, sizes, is_default').eq('store_id', storeId).order('name'),
        sb.from('categories').select('id, name').eq('store_id', storeId).order('sort'),
        sb.from('collections').select('id, name').eq('store_id', storeId).order('name'),
        sb.from('holidays').select('day').eq('store_id', storeId),
      ]);
      return {
        settings: settings.data,
        grids: grids.data ?? [],
        categories: categories.data ?? [],
        collections: collections.data ?? [],
        holidays: (holidays.data ?? []).map((h) => h.day),
      };
    },
    ['store-config', storeId],
    { revalidate: 60, tags: [`store:${storeId}`] },
  )();
}

export function storeSellers(storeId: string) {
  return unstable_cache(
    async () => {
      const { data } = await createAdminClient()
        .from('profiles')
        .select('id, full_name')
        .eq('store_id', storeId)
        .eq('role', 'vendedora')
        .eq('active', true)
        .order('full_name');
      return data ?? [];
    },
    ['store-sellers', storeId],
    { revalidate: 60, tags: [`store:${storeId}`] },
  )();
}

/** Meta do mês e contadores da sidebar (só para gestão) — 30 s. */
export function shellSummary(storeId: string) {
  return unstable_cache(
    async () => {
      const sb = createAdminClient();
      const t = today();
      const month = startOfMonth(t);
      const [goal, sold, paidWaiting, critical] = await Promise.all([
        sb
          .from('goals')
          .select('amount_cents')
          .eq('store_id', storeId)
          .is('seller_id', null)
          .eq('month', month)
          .maybeSingle(),
        sb
          .from('sales_daily')
          .select('revenue_cents')
          .eq('store_id', storeId)
          .gte('day', month)
          .lte('day', t),
        sb
          .from('orders')
          .select('id', { count: 'exact', head: true })
          .eq('store_id', storeId)
          .eq('status', 'pago'),
        sb
          .from('v_stock_alerts')
          .select('variant_id', { count: 'exact', head: true })
          .eq('store_id', storeId)
          .in('level', ['esgotado', 'critico']),
      ]);
      return {
        goalCents: Number(goal.data?.amount_cents ?? 0),
        soldCents: (sold.data ?? []).reduce((s, r) => s + Number(r.revenue_cents), 0),
        paidWaiting: paidWaiting.count ?? 0,
        stockCritical: critical.count ?? 0,
      };
    },
    ['shell-summary', storeId],
    { revalidate: 30, tags: [`store:${storeId}`, 'orders-badges'] },
  )();
}
