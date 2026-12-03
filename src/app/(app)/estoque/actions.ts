'use server';

import { revalidatePath } from 'next/cache';
import { type ActionResult, fail, ok } from '@/lib/action';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import type { MovementType } from '@/lib/stock';

export async function registerMovements(
  type: MovementType,
  items: { variant_id: string; qty: number; unit_cost_cents?: number }[],
  reference?: string,
  note?: string,
): Promise<ActionResult<number>> {
  await requireProfile('stock.move');
  if (!items.length) return { ok: false, error: 'Nenhuma peça informada' };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('register_stock_movements', {
    p_type: type,
    p_items: items,
    p_reference: reference || undefined,
    p_note: note || undefined,
  });
  if (error) return fail(error);
  revalidatePath('/estoque');
  return ok(data as number, `${data} lançamentos registrados`);
}

export async function openInventory(name: string, productIds?: string[]): Promise<ActionResult<string>> {
  await requireProfile('stock.move');
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('open_inventory', {
    p_name: name || 'Inventário',
    p_product_ids: productIds?.length ? productIds : undefined,
  });
  if (error) return fail(error);
  revalidatePath('/estoque/inventario');
  return ok(data as string);
}

export async function setCount(itemId: string, counted: number | null): Promise<ActionResult> {
  const profile = await requireProfile('stock.move');
  const supabase = await createClient();
  const { error } = await supabase
    .from('inventory_count_items')
    .update({ counted, counted_by: profile.id, counted_at: new Date().toISOString() })
    .eq('id', itemId);
  if (error) return fail(error);
  return ok();
}

export async function setInventoryStatus(
  id: string,
  status: 'em_aprovacao' | 'cancelado' | 'aberto',
): Promise<ActionResult> {
  await requireProfile('stock.move');
  const supabase = await createClient();
  const { error } = await supabase.from('inventory_counts').update({ status }).eq('id', id);
  if (error) return fail(error);
  revalidatePath(`/estoque/inventario/${id}`);
  return ok();
}

export async function approveInventory(id: string): Promise<ActionResult<number>> {
  await requireProfile('stock.approve');
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('approve_inventory', { p_inventory: id });
  if (error) return fail(error);
  revalidatePath(`/estoque/inventario/${id}`);
  revalidatePath('/estoque');
  return ok(data as number, `${data} ajustes lançados`);
}
