'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { type ActionResult, fail, ok } from '@/lib/action';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { onlyDigits } from '@/lib/doc';
import { toE164BR } from '@/lib/whatsapp';

export async function searchCustomers(term: string, limit = 10) {
  await requireProfile();
  const supabase = await createClient();
  const t = term.trim().replace(/[%,()]/g, '');
  let q = supabase
    .from('customers')
    .select('id, name, trade_name, whatsapp, city, state, document, seller_id, origin')
    .order('name')
    .limit(limit);
  if (t) {
    const digits = onlyDigits(t);
    q =
      digits.length >= 4
        ? q.or(`whatsapp.ilike.%${digits}%,document.ilike.%${digits}%`)
        : q.or(`name.ilike.%${t}%,trade_name.ilike.%${t}%,city.ilike.%${t}%`);
  }
  const { data } = await q;
  return data ?? [];
}

const customerSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, 'Informe o nome / razão social'),
  trade_name: z.string().trim().optional().nullable(),
  document: z.string().trim().optional().nullable(),
  whatsapp: z.string().trim().min(8, 'Informe o WhatsApp'),
  email: z
    .union([z.email('E-mail inválido'), z.literal('')])
    .optional()
    .nullable(),
  city: z.string().trim().optional().nullable(),
  state: z.string().trim().max(2).optional().nullable(),
  zip: z.string().trim().optional().nullable(),
  seller_id: z.string().uuid().optional().nullable(),
  origin: z
    .enum(['meta_ads', 'click_to_whatsapp', 'organico', 'indicacao', 'loja_fisica', 'instagram', 'outro'])
    .default('organico'),
  tags: z.array(z.string()).optional(),
  notes: z.string().optional().nullable(),
  marketing_consent: z.boolean().default(false),
  attribution_code: z.string().trim().optional().nullable(),
  attribution: z
    .object({
      fbclid: z.string().optional(),
      fbc: z.string().optional(),
      fbp: z.string().optional(),
      ctwa_clid: z.string().optional(),
      utm_source: z.string().optional(),
      utm_medium: z.string().optional(),
      utm_campaign: z.string().optional(),
      utm_content: z.string().optional(),
      campaign_name: z.string().optional(),
      ad_name: z.string().optional(),
    })
    .optional(),
});
export type CustomerInput = z.input<typeof customerSchema>;

export async function saveCustomer(input: CustomerInput): Promise<ActionResult<{ id: string }>> {
  const profile = await requireProfile('customers.edit');
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Dados inválidos' };
  const d = parsed.data;
  const whatsapp = toE164BR(d.whatsapp);
  if (!whatsapp) return { ok: false, error: 'WhatsApp inválido. Use DDD + número.' };
  const supabase = await createClient();
  const row = {
    store_id: profile.store_id,
    name: d.name,
    trade_name: d.trade_name || null,
    document: onlyDigits(d.document) || null,
    whatsapp,
    email: d.email || null,
    city: d.city || null,
    state: d.state ? d.state.toUpperCase() : null,
    zip: onlyDigits(d.zip) || null,
    seller_id: profile.role === 'vendedora' ? profile.id : d.seller_id || null,
    origin: d.origin,
    tags: d.tags ?? [],
    notes: d.notes || null,
  };
  try {
    let id = d.id;
    if (id) {
      const { error } = await supabase.from('customers').update(row).eq('id', id);
      if (error) throw error;
    } else {
      const { data, error } = await supabase
        .from('customers')
        .insert({ ...row, created_by: profile.id, marketing_consent: d.marketing_consent })
        .select('id')
        .single();
      if (error) throw error;
      id = data.id;
      await supabase.from('customer_consents').insert({
        store_id: profile.store_id,
        customer_id: id,
        purpose: 'marketing',
        granted: d.marketing_consent,
        source: profile.role,
        recorded_by: profile.id,
      });
      if (d.attribution_code) {
        await supabase.rpc('claim_attribution_code', { p_customer: id, p_code: d.attribution_code });
      }
      if (d.attribution && Object.values(d.attribution).some(Boolean)) {
        await supabase.from('attribution').insert({
          store_id: profile.store_id,
          customer_id: id,
          source: d.origin === 'click_to_whatsapp' ? 'click_to_whatsapp' : 'meta_ads',
          ...d.attribution,
        });
      }
    }
    revalidatePath('/clientes');
    return ok({ id: id! });
  } catch (e) {
    return fail(e);
  }
}

export async function setConsent(customerId: string, granted: boolean): Promise<ActionResult> {
  const profile = await requireProfile('customers.edit');
  const supabase = await createClient();
  const { error } = await supabase.from('customer_consents').insert({
    store_id: profile.store_id,
    customer_id: customerId,
    purpose: 'marketing',
    granted,
    source: profile.role,
    recorded_by: profile.id,
  });
  if (error) return fail(error);
  revalidatePath(`/clientes/${customerId}`);
  return ok();
}

export async function markContacted(customerId: string): Promise<ActionResult> {
  await requireProfile('customers.edit');
  const supabase = await createClient();
  const { error } = await supabase
    .from('customers')
    .update({ last_contact_at: new Date().toISOString() })
    .eq('id', customerId);
  if (error) return fail(error);
  return ok();
}
