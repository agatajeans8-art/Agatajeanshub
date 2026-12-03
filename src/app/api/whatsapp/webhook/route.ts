import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { env } from '@/lib/env';
import { toE164BR } from '@/lib/whatsapp';

/** Verificação do webhook (Meta → GET com hub.challenge). */
export function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  if (
    sp.get('hub.mode') === 'subscribe' &&
    sp.get('hub.verify_token') &&
    sp.get('hub.verify_token') === process.env.META_WEBHOOK_VERIFY_TOKEN
  ) {
    return new NextResponse(sp.get('hub.challenge') ?? '', { status: 200 });
  }
  return new NextResponse('Forbidden', { status: 403 });
}

interface Referral {
  ctwa_clid?: string;
  source_id?: string;
  source_type?: string;
  source_url?: string;
  headline?: string;
  body?: string;
}

/** Mensagens recebidas: guarda o referral do Click-to-WhatsApp (ctwa_clid) para atribuição. */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  const secret = process.env.META_APP_SECRET;
  if (secret) {
    const sig = req.headers.get('x-hub-signature-256') ?? '';
    const expected = 'sha256=' + createHmac('sha256', secret).update(raw).digest('hex');
    if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return new NextResponse('Invalid signature', { status: 401 });
    }
  }
  if (!env.storeId) return NextResponse.json({ ok: true });
  let payload: {
    entry?: { changes?: { value?: { messages?: { from?: string; referral?: Referral }[] } }[] }[];
  };
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const rows: Record<string, unknown>[] = [];
  for (const e of payload.entry ?? [])
    for (const c of e.changes ?? [])
      for (const m of c.value?.messages ?? []) {
        const r = m.referral;
        const phone = toE164BR(m.from ?? '');
        if (r?.ctwa_clid && phone) {
          rows.push({
            store_id: env.storeId,
            phone_e164: phone,
            ctwa_clid: r.ctwa_clid,
            source_id: r.source_id ?? null,
            source_type: r.source_type ?? null,
            source_url: r.source_url ?? null,
            headline: r.headline ?? null,
            body: r.body ?? null,
            raw: r as unknown as Record<string, unknown>,
          });
        }
      }
  if (rows.length) {
    const supabase = createAdminClient();
    await supabase
      .from('ctwa_referrals')
      .upsert(rows as never, { onConflict: 'store_id,ctwa_clid', ignoreDuplicates: true });
  }
  // A Meta exige 200 rápido
  return NextResponse.json({ ok: true, referrals: rows.length });
}
