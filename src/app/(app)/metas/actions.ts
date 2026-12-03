'use server';

import { revalidatePath } from 'next/cache';
import { type ActionResult, fail, ok } from '@/lib/action';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

export async function setStoreGoal(
  month: string,
  amountCents: number,
  split: boolean,
): Promise<ActionResult> {
  await requireProfile('goals.edit');
  const supabase = await createClient();
  const { error } = await supabase.rpc('set_store_goal', {
    p_month: month,
    p_amount_cents: amountCents,
    p_split: split,
  });
  if (error) return fail(error);
  revalidatePath('/metas');
  return ok();
}

export async function setSellerGoal(
  month: string,
  sellerId: string,
  amountCents: number,
): Promise<ActionResult> {
  const profile = await requireProfile('goals.edit');
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('goals')
    .select('id')
    .eq('month', month)
    .eq('seller_id', sellerId)
    .maybeSingle();
  const { error } = existing
    ? await supabase.from('goals').update({ amount_cents: amountCents }).eq('id', existing.id)
    : await supabase
        .from('goals')
        .insert({ store_id: profile.store_id, seller_id: sellerId, month, amount_cents: amountCents });
  if (error) return fail(error);
  revalidatePath('/metas');
  return ok();
}

export async function setCommissionRule(
  sellerId: string,
  rateBps: number,
  bonusBps: number,
  bonusFixedCents: number,
): Promise<ActionResult> {
  const profile = await requireProfile('goals.edit');
  const supabase = await createClient();
  const { error } = await supabase
    .from('commission_rules')
    .upsert(
      {
        store_id: profile.store_id,
        seller_id: sellerId,
        rate_bps: rateBps,
        goal_bonus_bps: bonusBps,
        goal_bonus_fixed_cents: bonusFixedCents,
      },
      { onConflict: 'store_id,seller_id' },
    );
  if (error) return fail(error);
  revalidatePath('/metas');
  return ok();
}

export async function setCalendar(weekdays: number[]): Promise<ActionResult> {
  const profile = await requireProfile('goals.edit');
  const supabase = await createClient();
  const { error } = await supabase
    .from('settings')
    .update({ working_weekdays: weekdays })
    .eq('store_id', profile.store_id);
  if (error) return fail(error);
  revalidatePath('/metas');
  return ok();
}

export async function addHoliday(day: string, name: string): Promise<ActionResult> {
  const profile = await requireProfile('goals.edit');
  const supabase = await createClient();
  const { error } = await supabase.from('holidays').insert({ store_id: profile.store_id, day, name });
  if (error) return fail(error);
  revalidatePath('/metas');
  return ok();
}

export async function removeHoliday(id: string): Promise<ActionResult> {
  await requireProfile('goals.edit');
  const supabase = await createClient();
  const { error } = await supabase.from('holidays').delete().eq('id', id);
  if (error) return fail(error);
  revalidatePath('/metas');
  return ok();
}
