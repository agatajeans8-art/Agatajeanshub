import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC = [
  '/login',
  '/auth',
  '/p/',
  '/design',
  '/w',
  '/api/whatsapp',
  '/manifest.webmanifest',
  '/offline',
];

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = request.nextUrl.pathname;
  const isPublic = path !== '/' && PUBLIC.some((p) => path.startsWith(p));
  if (isPublic) return NextResponse.next();
  if (!url || !key) {
    const to = request.nextUrl.clone();
    to.pathname = '/login';
    return NextResponse.redirect(to);
  }
  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // getClaims valida o JWT localmente (chaves ES256 via JWKS em cache) e só renova a sessão
  // quando o token expira — sem ida ao servidor de Auth a cada navegação.
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) {
    const to = request.nextUrl.clone();
    to.pathname = '/login';
    to.searchParams.set('next', path);
    return NextResponse.redirect(to);
  }
  return response;
}

export const config = {
  // não roda em estáticos, imagens, fontes, ícones, PWA, link público, webhook nem rotas de API públicas
  matcher: [
    '/((?!_next/static|_next/image|_next/data|favicon|icons/|brand/|fonts/|sw\\.js|robots\\.txt|manifest\\.webmanifest|offline|p/|w$|w\\?|api/whatsapp|design|.*\\.(?:png|jpg|jpeg|svg|webp|ico|woff2|css|js|map)$).*)',
  ],
};
