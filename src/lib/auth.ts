import 'server-only';
import { unstable_cache } from 'next/cache';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { can, homeFor, type Permission, type Role } from '@/lib/roles';
import { isSupabaseConfigured } from '@/lib/env';
import type { Tables } from '@/types/database';

export type Profile = Tables<'profiles'>;

/**
 * Perfil do usuário em cache curto (30 s). A identidade vem do JWT validado localmente
 * (getClaims); o banco continua sendo a autoridade: toda RLS/RPC confere perfil e "active".
 * Alterações de perfil invalidam o cache pela tag `profile:<id>`.
 */
const cachedProfile = (id: string) =>
  unstable_cache(
    async () => {
      const { data } = await createAdminClient().from('profiles').select('*').eq('id', id).maybeSingle();
      return data;
    },
    ['profile', id],
    { revalidate: 30, tags: [`profile:${id}`] },
  )();

export const getUserId = cache(async (): Promise<string | null> => {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return (data?.claims?.sub as string | undefined) ?? null;
});

export const getProfile = cache(async (): Promise<Profile | null> => {
  const id = await getUserId();
  if (!id) return null;
  let p: Profile | null;
  try {
    p = await cachedProfile(id);
  } catch {
    // sem service role (ex.: ambiente local sem chave): busca direta pela sessão
    const supabase = await createClient();
    p = (await supabase.from('profiles').select('*').eq('id', id).maybeSingle()).data;
  }
  return p && p.active ? p : null;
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
