import { randomBytes } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { env } from '@/lib/env';
import { waLink } from '@/lib/whatsapp';

/**
 * Link rastreado para anúncios e bio:  /w?v=<id da vendedora>&utm_source=…&utm_campaign=…&fbclid=…
 * Salva fbclid→fbc, cookie _fbp, UTMs, IP e user agent com um código curto e abre o WhatsApp
 * com a mensagem "… Código #AB12CD". A vendedora informa o código no cadastro da cliente.
 */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const supabase = createAdminClient();
  const code = randomBytes(4).toString('hex').slice(0, 6).toUpperCase();
  const fbclid = sp.get('fbclid');
  const now = Date.now();
  let phone: string | null = null;
  const seller = sp.get('v');
  if (seller && /^[0-9a-f-]{36}$/.test(seller)) {
    const { data } = await supabase.from('profiles').select('phone').eq('id', seller).maybeSingle();
    phone = data?.phone ?? null;
  }
  if (!phone && env.storeId) {
    const { data } = await supabase.from('stores').select('phone').eq('id', env.storeId).maybeSingle();
    phone = data?.phone ?? null;
  }
  if (env.storeId) {
    await supabase.from('attribution').insert({
      store_id: env.storeId,
      source: 'meta_ads',
      code,
      fbclid,
      fbc: fbclid ? `fb.1.${now}.${fbclid}` : (req.cookies.get('_fbc')?.value ?? null),
      fbp: req.cookies.get('_fbp')?.value ?? null,
      utm_source: sp.get('utm_source'),
      utm_medium: sp.get('utm_medium'),
      utm_campaign: sp.get('utm_campaign'),
      utm_content: sp.get('utm_content'),
      utm_term: sp.get('utm_term'),
      campaign_id: sp.get('campaign_id'),
      campaign_name: sp.get('campaign_name') ?? sp.get('utm_campaign'),
      ad_id: sp.get('ad_id'),
      ad_name: sp.get('ad_name'),
      landing_url: req.nextUrl.toString().slice(0, 1000),
      client_ip: (req.headers.get('x-forwarded-for') ?? '').split(',')[0]?.trim() || null,
      client_user_agent: req.headers.get('user-agent'),
    });
  }
  const text = sp.get('msg') ?? 'Olá! Vim pelo anúncio e quero conhecer o atacado da Agata Jeans.';
  return NextResponse.redirect(waLink(phone, `${text} Código #${code}`), 302);
}
