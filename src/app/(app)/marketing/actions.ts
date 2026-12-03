'use server';

import { revalidatePath } from 'next/cache';
import { type ActionResult, fail, ok } from '@/lib/action';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

export async function saveSpend(campaign: string, month: string, amountCents: number): Promise<ActionResult> {
  const profile = await requireProfile('marketing');
  const supabase = await createClient();
  const { error } = await supabase
    .from('campaign_spend')
    .upsert(
      { store_id: profile.store_id, campaign_name: campaign, month, amount_cents: amountCents },
      { onConflict: 'store_id,campaign_name,month' },
    );
  if (error) return fail(error);
  revalidatePath('/marketing');
  return ok();
}

export async function retryEvent(id: string): Promise<ActionResult> {
  await requireProfile('marketing');
  const supabase = await createClient();
  const { error } = await supabase.rpc('retry_meta_event', { p_id: id });
  if (error) return fail(error);
  revalidatePath('/marketing');
  return ok();
}
