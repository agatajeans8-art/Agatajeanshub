import 'server-only';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { can, homeFor, type Permission, type Role } from '@/lib/roles';
import { isSupabaseConfigured } from '@/lib/env';
import type { Tables } from '@/types/database';

export type Profile = Tables<'profiles'>;

export const getProfile = cache(async (): Promise<Profile | null> => {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
  return data && data.active ? data : null;
});

/** Exige login (e opcionalmente uma permissão). Redireciona para a home do perfil se não puder. */
export async function requireProfile(perm?: Permission): Promise<Profile> {
  const p = await getProfile();
  if (!p) redirect('/login');
  if (perm && !can(p.role as Role, perm)) redirect(homeFor(p.role as Role));
  return p;
}

export async function requireRole(...roles: Role[]): Promise<Profile> {
  const p = await getProfile();
  if (!p) redirect('/login');
  if (!roles.includes(p.role as Role)) redirect(homeFor(p.role as Role));
  return p;
}
