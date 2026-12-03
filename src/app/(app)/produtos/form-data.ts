import 'server-only';
import { createClient } from '@/lib/supabase/server';

export async function loadProductFormData(storeId: string, canSeeSuppliers: boolean) {
  const supabase = await createClient();
  const [cats, cols, sups, grids, settings] = await Promise.all([
    supabase.from('categories').select('id, name').order('sort'),
    supabase.from('collections').select('id, name').eq('active', true).order('name'),
    canSeeSuppliers
      ? supabase.from('suppliers').select('id, name').eq('active', true).order('name')
      : Promise.resolve({ data: [] }),
    supabase.from('size_grids').select('id, name, sizes, is_default').order('name'),
    supabase.from('settings').select('closed_grid_discount_bps').eq('store_id', storeId).maybeSingle(),
  ]);
  return {
    categories: cats.data ?? [],
    collections: cols.data ?? [],
    suppliers: (sups.data ?? []) as { id: string; name: string }[],
    grids: grids.data ?? [],
    defaultDiscountBps: settings.data?.closed_grid_discount_bps ?? 500,
  };
}
