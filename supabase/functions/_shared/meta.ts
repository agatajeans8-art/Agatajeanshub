/**
 * Meta Conversions API — normalização, hash e montagem de eventos.
 * TypeScript puro (sem APIs do Deno/Node além de crypto.subtle) para rodar na Edge Function e nos testes.
 * Referência: docs CAPI (server-event, customer-information-parameters, business-messaging).
 */

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const stripAccents = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

export const normalize = {
  /** e-mail: trim + minúsculas */
  em: (v?: string | null) => (v ? v.trim().toLowerCase() : null),
  /** telefone: só dígitos, com código do país, sem zeros à esquerda */
  ph: (v?: string | null) => {
    if (!v) return null;
    let d = v.replace(/\D/g, '').replace(/^0+/, '');
    if (d.length === 10 || d.length === 11) d = '55' + d;
    return d.length >= 12 ? d : null;
  },
  /** nome: minúsculas, sem pontuação (acentos removidos para a-z) */
  name: (v?: string | null) =>
    v
      ? stripAccents(v)
          .toLowerCase()
          .replace(/[^a-z ]/g, '')
          .trim() || null
      : null,
  /** cidade: minúsculas, sem pontuação/espaços */
  ct: (v?: string | null) =>
    v
      ? stripAccents(v)
          .toLowerCase()
          .replace(/[^a-z]/g, '') || null
      : null,
  /** estado: sigla de 2 letras minúscula */
  st: (v?: string | null) => (v ? v.trim().toLowerCase().slice(0, 2) : null),
  /** CEP: sem traço/espaço */
  zp: (v?: string | null) => (v ? v.replace(/\D/g, '') || null : null),
  country: (v?: string | null) => (v ? v.trim().toLowerCase().slice(0, 2) : null),
};

export interface CustomerForMeta {
  id: string;
  name: string | null;
  email: string | null;
  whatsapp: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
}

export interface AttributionForMeta {
  fbc?: string | null;
  fbp?: string | null;
  ctwa_clid?: string | null;
  client_ip?: string | null;
  client_user_agent?: string | null;
}

export async function buildUserData(
  c: CustomerForMeta,
  a: AttributionForMeta | null,
  opts: { wabaId?: string | null } = {},
) {
  const [first, ...rest] = (c.name ?? '').trim().split(/\s+/);
  const fields: Record<string, string | null> = {
    em: normalize.em(c.email),
    ph: normalize.ph(c.whatsapp),
    fn: normalize.name(first),
    ln: normalize.name(rest.join(' ')),
    ct: normalize.ct(c.city),
    st: normalize.st(c.state),
    zp: normalize.zp(c.zip),
    country: 'br',
    external_id: c.id,
  };
  const ud: Record<string, string | string[]> = {};
  for (const [k, v] of Object.entries(fields)) if (v) ud[k] = [await sha256Hex(v)];
  // NÃO hasheados
  if (a?.fbc) ud.fbc = a.fbc;
  if (a?.fbp) ud.fbp = a.fbp;
  if (a?.client_ip) ud.client_ip_address = a.client_ip;
  if (a?.client_user_agent) ud.client_user_agent = a.client_user_agent;
  if (a?.ctwa_clid) {
    ud.ctwa_clid = a.ctwa_clid;
    if (opts.wabaId) ud.whatsapp_business_account_id = opts.wabaId;
  }
  return ud;
}

export interface QueueEvent {
  event_name: 'Lead' | 'InitiateCheckout' | 'Purchase';
  event_id: string;
  event_time: string; // ISO
  value_cents: number | null;
  channel?: 'pdv' | 'whatsapp' | null;
}

export interface OrderItemForMeta {
  sku: string;
  qty: number;
  unit_price_cents: number;
}

export type Destination = { kind: 'dataset'; reason: 'ctwa' } | { kind: 'pixel' };

/** Click-to-WhatsApp (tem ctwa_clid + WABA) → dataset do WhatsApp; senão → Pixel. */
export function chooseDestination(a: AttributionForMeta | null, wabaId?: string | null): Destination {
  return a?.ctwa_clid && wabaId ? { kind: 'dataset', reason: 'ctwa' } : { kind: 'pixel' };
}

export function actionSourceFor(ev: QueueEvent, dest: Destination): string {
  if (dest.kind === 'dataset') return 'business_messaging';
  if (ev.channel === 'pdv') return 'physical_store';
  if (ev.channel === 'whatsapp') return 'chat';
  return 'system_generated';
}

/** Evento no formato da CAPI. Valor em BRL (real, sem frete). */
export async function buildServerEvent(
  ev: QueueEvent,
  customer: CustomerForMeta,
  attribution: AttributionForMeta | null,
  items: OrderItemForMeta[],
  opts: { wabaId?: string | null } = {},
) {
  const dest = chooseDestination(attribution, opts.wabaId);
  const event: Record<string, unknown> = {
    event_name: ev.event_name,
    event_time: Math.floor(new Date(ev.event_time).getTime() / 1000),
    event_id: ev.event_id,
    action_source: actionSourceFor(ev, dest),
    user_data: await buildUserData(customer, attribution, opts),
  };
  if (dest.kind === 'dataset') event.messaging_channel = 'whatsapp';
  if (ev.event_name !== 'Lead') {
    const custom: Record<string, unknown> = {
      currency: 'BRL',
      value: Number(((ev.value_cents ?? 0) / 100).toFixed(2)),
      content_type: 'product',
      contents: items.map((i) => ({
        id: i.sku,
        quantity: i.qty,
        item_price: Number((i.unit_price_cents / 100).toFixed(2)),
      })),
      content_ids: items.map((i) => i.sku),
    };
    if (ev.event_name === 'InitiateCheckout') custom.num_items = items.reduce((s, i) => s + i.qty, 0);
    event.custom_data = custom;
  }
  return { event, dest };
}

/** Eventos com mais de 7 dias são recusados pela CAPI (o lote inteiro falha). */
export function isTooOld(eventTimeIso: string, now = Date.now()): boolean {
  return now - new Date(eventTimeIso).getTime() > 7 * 86_400_000 - 60_000;
}

/** Backoff exponencial: 1, 2, 4, 8… minutos (máx. 8 tentativas). */
export const MAX_ATTEMPTS = 8;
export function nextAttemptAt(attempts: number, now = Date.now()): string {
  return new Date(now + Math.min(2 ** attempts, 240) * 60_000).toISOString();
}
