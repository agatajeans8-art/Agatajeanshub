// Supabase Edge Function: processa a fila meta_events_queue e envia à Conversions API.
// Chamada pelo pg_cron a cada 5 min (Authorization: Bearer CRON_SECRET). Deploy com --no-verify-jwt.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.120.0';
import {
  MAX_ATTEMPTS,
  buildServerEvent,
  isTooOld,
  nextAttemptAt,
  type AttributionForMeta,
  type CustomerForMeta,
  type OrderItemForMeta,
  type QueueEvent,
} from '../_shared/meta.ts';

const env = (k: string) => Deno.env.get(k) ?? '';

Deno.serve(async (req) => {
  const auth = req.headers.get('Authorization') ?? '';
  if (!env('CRON_SECRET') || auth !== `Bearer ${env('CRON_SECRET')}`) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401 });
  }
  const supabase = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false },
  });
  const version = env('META_GRAPH_API_VERSION') || 'v27.0';
  const token = env('META_CAPI_ACCESS_TOKEN');
  const pixel = env('META_PIXEL_ID');
  const waba = env('META_WABA_ID') || null;
  const testCode = env('META_TEST_EVENT_CODE') || null;

  const { data: queue, error } = await supabase
    .from('meta_events_queue')
    .select('*')
    .eq('status', 'pending')
    .eq('is_demo', false)
    .lte('next_attempt_at', new Date().toISOString())
    .order('created_at')
    .limit(100);
  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });

  const results = { sent: 0, failed: 0, skipped: 0, retry: 0 };
  let datasetId: string | null = null;

  for (const row of queue ?? []) {
    const skip = async (reason: string) => {
      results.skipped++;
      await supabase
        .from('meta_events_queue')
        .update({ status: 'skipped', last_error: reason })
        .eq('id', row.id);
    };
    if (!token || (!pixel && !waba)) {
      await skip('Meta não configurado (token/pixel ausentes)');
      continue;
    }
    if (isTooOld(row.event_time)) {
      await skip('Evento com mais de 7 dias (limite da CAPI)');
      continue;
    }
    const { data: c } = await supabase
      .from('customers')
      .select('id, name, email, whatsapp, city, state, zip, marketing_consent')
      .eq('id', row.customer_id)
      .maybeSingle();
    if (!c) {
      await skip('Cliente não encontrada');
      continue;
    }
    if (!c.marketing_consent) {
      await skip('Sem consentimento LGPD');
      continue;
    }
    let attribution: AttributionForMeta | null = null;
    let items: OrderItemForMeta[] = [];
    let channel: 'pdv' | 'whatsapp' | null = null;
    if (row.order_id) {
      const { data: o } = await supabase
        .from('orders')
        .select('channel, attribution_id, order_items(sku, qty, unit_price_cents)')
        .eq('id', row.order_id)
        .maybeSingle();
      channel = o?.channel ?? null;
      items = (o?.order_items ?? []) as OrderItemForMeta[];
      if (o?.attribution_id) {
        const { data: a } = await supabase
          .from('attribution')
          .select('fbc, fbp, ctwa_clid, client_ip, client_user_agent')
          .eq('id', o.attribution_id)
          .maybeSingle();
        attribution = a;
      }
    }
    if (!attribution) {
      const { data: a } = await supabase
        .from('attribution')
        .select('fbc, fbp, ctwa_clid, client_ip, client_user_agent')
        .eq('customer_id', c.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      attribution = a;
    }
    const ev: QueueEvent = {
      event_name: row.event_name,
      event_id: row.event_id,
      event_time: row.event_time,
      value_cents: row.value_cents,
      channel,
    };
    const { event, dest } = await buildServerEvent(ev, c as CustomerForMeta, attribution, items, {
      wabaId: waba,
    });

    let url: string;
    if (dest.kind === 'dataset') {
      if (!datasetId) {
        const { data: s } = await supabase
          .from('settings')
          .select('meta_dataset_id')
          .eq('store_id', row.store_id)
          .maybeSingle();
        datasetId = s?.meta_dataset_id ?? null;
        if (!datasetId) {
          const r = await fetch(
            `https://graph.facebook.com/${version}/${waba}/dataset?access_token=${encodeURIComponent(token)}`,
            { method: 'POST' },
          );
          const j = await r.json().catch(() => ({}));
          datasetId = j?.id ?? null;
          if (datasetId)
            await supabase
              .from('settings')
              .update({ meta_dataset_id: datasetId })
              .eq('store_id', row.store_id);
        }
      }
      if (!datasetId) {
        await skip('Não foi possível obter o dataset do WhatsApp (WABA)');
        continue;
      }
      url = `https://graph.facebook.com/${version}/${datasetId}/events`;
    } else {
      if (!pixel) {
        await skip('Pixel não configurado');
        continue;
      }
      url = `https://graph.facebook.com/${version}/${pixel}/events`;
    }
    const body: Record<string, unknown> = { data: [event], access_token: token };
    if (testCode) body.test_event_code = testCode;
    const safeRequest = { url, data: [event], test_event_code: testCode };
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && (json.events_received ?? 0) >= 1) {
        results.sent++;
        await supabase
          .from('meta_events_queue')
          .update({
            status: 'sent',
            sent_at: new Date().toISOString(),
            attempts: row.attempts + 1,
            response: json,
            request: safeRequest,
            test_mode: !!testCode,
            last_error: null,
          })
          .eq('id', row.id);
      } else {
        throw new Error(json?.error?.message ?? `HTTP ${res.status}`);
      }
    } catch (e) {
      const attempts = row.attempts + 1;
      const final = attempts >= MAX_ATTEMPTS;
      final ? results.failed++ : results.retry++;
      await supabase
        .from('meta_events_queue')
        .update({
          status: final ? 'failed' : 'pending',
          attempts,
          next_attempt_at: nextAttemptAt(attempts),
          last_error: String((e as Error).message).slice(0, 500),
          request: safeRequest,
        })
        .eq('id', row.id);
    }
  }
  return new Response(JSON.stringify({ processed: queue?.length ?? 0, ...results }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
