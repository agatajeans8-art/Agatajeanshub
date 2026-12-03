'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { type ActionResult, fail, ok } from '@/lib/action';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

export async function openCash(openingCents: number): Promise<ActionResult> {
  await requireProfile('cash');
  const supabase = await createClient();
  const { error } = await supabase.rpc('open_cash_session', { p_opening_cents: openingCents });
  if (error) return fail(error);
  revalidatePath('/pdv');
  return ok();
}

export async function cashMovement(
  type: 'sangria' | 'suprimento',
  amountCents: number,
  note?: string,
): Promise<ActionResult> {
  await requireProfile('cash');
  const supabase = await createClient();
  const { error } = await supabase.rpc('add_cash_movement', {
    p_type: type,
    p_amount_cents: amountCents,
    p_note: note || undefined,
  });
  if (error) return fail(error);
  revalidatePath('/pdv/caixa');
  return ok();
}

export async function closeCash(
  countedCents: number,
  notes?: string,
): Promise<ActionResult<Record<string, unknown>>> {
  await requireProfile('cash');
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('close_cash_session', {
    p_counted_cents: countedCents,
    p_notes: notes || undefined,
  });
  if (error) return fail(error);
  revalidatePath('/pdv');
  return ok(data as Record<string, unknown>);
}

export interface PdvSalePayload {
  customer_id?: string | null;
  seller_id?: string | null;
  items: { variant_id: string; qty: number }[];
  discount_cents?: number;
  manager_approved_by?: string | null;
  payments: { method: string; amount_cents: number; change_cents?: number; installments?: number }[];
}

export async function pdvSale(payload: PdvSalePayload): Promise<ActionResult<string>> {
  await requireProfile('pdv');
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('pdv_sale', { p_payload: payload as never });
  if (error) return fail(error);
  revalidateTag('orders-badges');
  revalidatePath('/pdv/caixa');
  return ok(data as string);
}

export async function registerReturn(
  orderId: string,
  items: { variant_id: string; qty: number }[],
  mode: 'troca' | 'devolucao',
  refundMethod?: string,
  note?: string,
): Promise<ActionResult<number>> {
  await requireProfile('pdv');
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('register_return', {
    p_order: orderId,
    p_items: items,
    p_mode: mode,
    p_refund_method: refundMethod || undefined,
    p_note: note || undefined,
  });
  if (error) return fail(error);
  return ok(Number(data));
}

export async function findOrderForReturn(code: string) {
  await requireProfile('pdv');
  const supabase = await createClient();
  const n = Number(code.replace(/\D/g, ''));
  if (!n) return null;
  const { data } = await supabase
    .from('orders')
    .select(
      'id, code, status, paid_at, total_cents, subtotal_cents, discount_cents, customers(name, trade_name), order_items(variant_id, ref, name, color, size, sku, qty, returned_qty, unit_price_cents)',
    )
    .eq('number', n)
    .maybeSingle();
  return data;
}
