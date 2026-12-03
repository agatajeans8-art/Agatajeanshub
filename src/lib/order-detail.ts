import 'server-only';
import { createClient } from '@/lib/supabase/server';

export async function loadOrderDetail(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('orders')
    .select(
      `*, customers(id, name, trade_name, whatsapp, city, state, document),
       profiles(full_name),
       order_items(id, variant_id, product_id, ref, name, color, size, sku, qty, unit_price_cents, closed_grid_qty, total_cents, picked_qty, returned_qty, product_variants(ean)),
       payments(id, method, amount_cents, change_cents, installments, proof_path, status, paid_at),
       order_status_history(id, from_status, to_status, note, created_at, profiles(full_name))`,
    )
    .eq('id', id)
    .maybeSingle();
  return data;
}
export type OrderDetailData = NonNullable<Awaited<ReturnType<typeof loadOrderDetail>>>;
