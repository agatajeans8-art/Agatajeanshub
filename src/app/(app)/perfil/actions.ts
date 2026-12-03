'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { type ActionResult, fail, ok } from '@/lib/action';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { toE164BR } from '@/lib/whatsapp';

export async function updateMyProfile(name: string, phone: string): Promise<ActionResult> {
  const p = await requireProfile();
  const supabase = await createClient();
  const { error } = await supabase
    .from('profiles')
    .update({ full_name: name, phone: toE164BR(phone) ?? (phone || null) })
    .eq('id', p.id);
  if (error) return fail(error);
  revalidateTag(`profile:${p.id}`);
  revalidatePath('/perfil');
  return ok();
}

export async function changePassword(password: string): Promise<ActionResult> {
  await requireProfile();
  if (password.length < 8) return { ok: false, error: 'A senha precisa de 8 caracteres' };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return fail(error);
  return ok();
}
