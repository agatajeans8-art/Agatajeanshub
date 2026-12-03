/** Fetch instrumentado: com PERF_LOG=1, registra cada chamada ao Supabase (rota e duração). */
export function perfFetch(): typeof fetch | undefined {
  if (process.env.PERF_LOG !== '1') return undefined;
  return async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const t = performance.now();
    const res = await fetch(input, init);
    const u = new URL(url);
    const name = u.pathname.replace('/rest/v1/', '').replace('/auth/v1/', 'auth:');
    const sel = u.searchParams.get('select');
    console.warn(
      `[perf] ${Date.now()} ${Math.round(performance.now() - t)}ms ${init?.method ?? 'GET'} ${name}${sel ? ` select=${sel.slice(0, 60)}` : ''}`,
    );
    return res;
  };
}
