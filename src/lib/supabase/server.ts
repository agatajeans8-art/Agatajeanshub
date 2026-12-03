import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from '@/types/database';
import { env } from '@/lib/env';
import { perfFetch } from './perf-fetch';

export async function createClient() {
  const cookieStore = await cookies();
  const f = perfFetch();
  return createServerClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    ...(f ? { global: { fetch: f } } : {}),
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // chamado de Server Component: o middleware renova a sessão
        }
      },
    },
  });
}
