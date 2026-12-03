'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';
import { type ActionResult, fail, ok } from '@/lib/action';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { toE164BR } from '@/lib/whatsapp';
import type { Role } from '@/lib/roles';

export async function saveStore(d: {
  name: string;
  legal_name: string;
  document: string;
  phone: string;
  email: string;
}): Promise<ActionResult> {
  const profile = await requireProfile('settings.sensitive');
  const supabase = await createClient();
  const { error } = await supabase
    .from('stores')
    .update({
      name: d.name,
      legal_name: d.legal_name || null,
      document: d.document.replace(/\D/g, '') || null,
      phone: toE164BR(d.phone) ?? (d.phone || null),
      email: d.email || null,
    })
    .eq('id', profile.store_id);
  if (error) return fail(error);
  revalidateTag(`store:${profile.store_id}`);
  revalidatePath('/configuracoes');
  return ok();
}

export async function saveSettings(patch: Record<string, unknown>): Promise<ActionResult> {
  const profile = await requireProfile('settings');
  const allowed = [
    'min_order_pieces',
    'min_order_value_cents',
    'min_order_mode',
    'default_grid_id',
    'closed_grid_discount_bps',
    'payment_methods',
    'shipping_types',
    'discount_limits',
    'ranking_show_values',
    'stale_product_days',
    'coverage_alert_days',
    'whatsapp_templates',
    'pix_key',
    'payment_instructions',
  ];
  const sensitive = ['meta_enabled', 'meta_send_initiate_checkout'];
  const isAdmin = profile.role === 'admin';
  const clean = Object.fromEntries(
    Object.entries(patch).filter(([k]) => allowed.includes(k) || (isAdmin && sensitive.includes(k))),
  );
  const supabase = await createClient();
  const { error } = await supabase
    .from('settings')
    .update(clean as never)
    .eq('store_id', profile.store_id);
  if (error) return fail(error);
  revalidateTag(`store:${profile.store_id}`);
  revalidatePath('/configuracoes');
  return ok();
}

export async function saveGrid(d: { id?: string; name: string; sizes: string[] }): Promise<ActionResult> {
  const profile = await requireProfile('settings');
  if (!d.name || !d.sizes.length) return { ok: false, error: 'Informe o nome e os tamanhos' };
  const supabase = await createClient();
  const row = { store_id: profile.store_id, name: d.name, sizes: d.sizes };
  const { error } = d.id
    ? await supabase.from('size_grids').update(row).eq('id', d.id)
    : await supabase.from('size_grids').insert(row);
  if (error) return fail(error);
  revalidateTag(`store:${profile.store_id}`);
  revalidatePath('/configuracoes');
  return ok();
}

export async function saveSimple(
  table: 'categories' | 'collections' | 'suppliers',
  name: string,
  extra: Record<string, unknown> = {},
): Promise<ActionResult> {
  const profile = await requireProfile('settings');
  const supabase = await createClient();
  const { error } = await supabase
    .from(table)
    .insert({ store_id: profile.store_id, name, ...extra } as never);
  if (error) return fail(error);
  revalidateTag(`store:${profile.store_id}`);
  revalidatePath('/configuracoes');
  return ok();
}

const userSchema = z.object({
  email: z.email('E-mail inválido'),
  full_name: z.string().trim().min(2, 'Informe o nome'),
  role: z.enum(['admin', 'gerente', 'vendedora', 'caixa', 'estoque']),
  phone: z.string().optional(),
  password: z.string().min(8, 'A senha precisa de 8 caracteres'),
  commission_pct: z.number().min(0).max(100).optional(),
});

export async function createUser(input: z.input<typeof userSchema>): Promise<ActionResult> {
  const profile = await requireProfile('users');
  const parsed = userSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Dados inválidos' };
  const d = parsed.data;
  try {
    const admin = createAdminClient();
    const { data, error } = await admin.auth.admin.createUser({
      email: d.email,
      password: d.password,
      email_confirm: true,
      user_metadata: {
        store_id: profile.store_id,
        full_name: d.full_name,
        role: d.role,
        phone: toE164BR(d.phone),
      },
    });
    if (error) throw error;
    if (d.role === 'vendedora' && d.commission_pct !== undefined) {
      await admin.from('commission_rules').upsert(
        {
          store_id: profile.store_id,
          seller_id: data.user.id,
          rate_bps: Math.round(d.commission_pct * 100),
        },
        { onConflict: 'store_id,seller_id' },
      );
    }
    await admin.from('audit_log').insert({
      store_id: profile.store_id,
      actor_id: profile.id,
      action: 'usuario_criado',
      entity: 'profiles',
      entity_id: data.user.id,
      data: { email: d.email, role: d.role },
    });
    revalidatePath('/configuracoes');
    return ok();
  } catch (e) {
    return fail(e);
  }
}

export async function updateUser(
  id: string,
  patch: { role?: Role; active?: boolean; discount_limit_bps?: number | null; phone?: string },
): Promise<ActionResult> {
  const profile = await requireProfile('users');
  if (id === profile.id && (patch.role || patch.active === false))
    return { ok: false, error: 'Você não pode alterar o próprio perfil de acesso.' };
  const supabase = await createClient();
  const p: Record<string, unknown> = { ...patch };
  if (patch.phone !== undefined) p.phone = toE164BR(patch.phone) ?? patch.phone;
  const { error } = await supabase
    .from('profiles')
    .update(p as never)
    .eq('id', id);
  if (error) return fail(error);
  revalidateTag(`profile:${id}`);
  revalidateTag(`store:${profile.store_id}`);
  try {
    await createAdminClient()
      .from('audit_log')
      .insert({
        store_id: profile.store_id,
        actor_id: profile.id,
        action: 'usuario_alterado',
        entity: 'profiles',
        entity_id: id,
        data: patch as never,
      });
  } catch {
    // auditoria é best-effort aqui (service role ausente em dev)
  }
  revalidatePath('/configuracoes');
  return ok();
}
