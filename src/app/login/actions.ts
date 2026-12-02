'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { env, isSupabaseConfigured } from '@/lib/env';
import { homeFor, type Role } from '@/lib/roles';

export interface LoginState {
  error?: string;
  sent?: boolean;
}

const schema = z.object({
  email: z.email('Informe um e-mail válido'),
  password: z.string().optional(),
  mode: z.enum(['senha', 'link']),
  next: z.string().optional(),
});

export async function signIn(_: LoginState, form: FormData): Promise<LoginState> {
  if (!isSupabaseConfigured()) return { error: 'O banco ainda não foi conectado. Veja PENDENCIAS.md.' };
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' };
  const { email, password, mode, next } = parsed.data;
  const supabase = await createClient();
  if (mode === 'link') {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
        emailRedirectTo: `${env.siteUrl}/auth/callback?next=${encodeURIComponent(next || '/')}`,
      },
    });
    if (error) return { error: 'Não foi possível enviar o link. Confira o e-mail.' };
    return { sent: true };
  }
  if (!password) return { error: 'Informe a senha' };
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: 'E-mail ou senha incorretos.' };
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, active')
    .eq('id', data.user.id)
    .maybeSingle();
  if (!profile || !profile.active) {
    await supabase.auth.signOut();
    return { error: 'Usuário sem acesso ativo. Fale com a administração.' };
  }
  redirect(next && next.startsWith('/') && next !== '/' ? next : homeFor(profile.role as Role));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
