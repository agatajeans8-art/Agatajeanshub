'use server';

import { createClient as createPlainClient } from '@supabase/supabase-js';
import { revalidatePath, revalidateTag } from 'next/cache';
import { type ActionResult, fail, ok } from '@/lib/action';
import { requireProfile } from '@/lib/auth';
import { env } from '@/lib/env';
import { createClient } from '@/lib/supabase/server';
import type { OrderStatus } from '@/lib/orders';
import type { Database } from '@/types/database';

export interface SaveOrderPayload {
  id?: string;
  channel?: 'whatsapp' | 'pdv';
  customer_id?: string | null;
  seller_id?: string | null;
  origin?: string;
  attribution_id?: string | null;
  discount_cents?: number;
  shipping_cents?: number;
  shipping_type?: string | null;
  notes?: string | null;
  status?: 'rascunho' | 'aguardando_pagamento';
  items: { variant_id: string; qty: number }[];
  manager_approved_by?: string | null;
}

function revalidateOrders(id?: string) {
  revalidateTag('orders-badges');
  revalidatePath('/pedidos');
  revalidatePath('/vendedora');
  if (id) revalidatePath(`/pedidos/${id}`);
}

export async function saveOrder(payload: SaveOrderPayload): Promise<ActionResult<string>> {
  await requireProfile();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('save_order', {
    p_payload: {
      channel: 'whatsapp',
      ...payload,
    } as unknown as Database['public']['Functions']['save_order']['Args']['p_payload'],
  });
  if (error) return fail(error);
  revalidateOrders(data as string);
  return ok(data as string);
}

export async function changeOrderStatus(
  id: string,
  to: OrderStatus,
  note?: string,
  tracking?: string,
): Promise<ActionResult> {
  await requireProfile();
  const supabase = await createClient();
  const { error } = await supabase.rpc('change_order_status', {
    p_order: id,
    p_to: to,
    p_note: note || undefined,
    p_tracking: tracking || undefined,
  });
  if (error) return fail(error);
  revalidateOrders(id);
  return ok();
}

export async function addPayment(
  id: string,
  method: string,
  amountCents: number,
  proofPath?: string | null,
  installments = 1,
): Promise<ActionResult> {
  await requireProfile();
  const supabase = await createClient();
  const { error } = await supabase.rpc('add_payment', {
    p_order: id,
    p_method: method,
    p_amount_cents: amountCents,
    p_proof_path: proofPath || undefined,
    p_installments: installments,
  });
  if (error) return fail(error);
  revalidateOrders(id);
  return ok();
}

export async function updateShipping(
  id: string,
  data: {
    shipping_type?: string | null;
    shipping_cents?: number | null;
    carrier?: string | null;
    tracking?: string | null;
  },
): Promise<ActionResult> {
  await requireProfile();
  const supabase = await createClient();
  const { error } = await supabase.rpc('update_order_shipping', {
    p_order: id,
    p_shipping_type: data.shipping_type ?? undefined,
    p_shipping_cents: data.shipping_cents ?? undefined,
    p_carrier: data.carrier ?? undefined,
    p_tracking: data.tracking ?? undefined,
  } as Database['public']['Functions']['update_order_shipping']['Args']);
  if (error) return fail(error);
  revalidateOrders(id);
  return ok();
}

export async function pickItem(id: string, code: string) {
  await requireProfile('orders.fulfill');
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('pick_item', { p_order: id, p_code: code });
  if (error) return { result: 'error', message: error.message } as const;
  return data as {
    result: 'ok' | 'excess' | 'not_in_order';
    sku?: string;
    picked?: number;
    qty?: number;
    complete?: boolean;
    code?: string;
  };
}

export async function resetPicking(id: string): Promise<ActionResult> {
  await requireProfile('orders.fulfill');
  const supabase = await createClient();
  const { error } = await supabase.rpc('reset_picking', { p_order: id });
  if (error) return fail(error);
  revalidateOrders(id);
  return ok();
}

/**
 * Aprovação do gerente por e-mail + senha (desconto acima do limite).
 * Valida num cliente isolado (sem cookies) e confere o perfil. Não troca a sessão atual.
 */
export async function verifyManager(email: string, password: string): Promise<ActionResult<string>> {
  const me = await requireProfile();
  const plain = createPlainClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await plain.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { ok: false, error: 'E-mail ou senha do gerente incorretos.' };
  const { data: prof } = await plain
    .from('profiles')
    .select('id, role, store_id, active')
    .eq('id', data.user.id)
    .maybeSingle();
  await plain.auth.signOut();
  if (!prof || !prof.active || prof.store_id !== me.store_id || !['admin', 'gerente'].includes(prof.role)) {
    return { ok: false, error: 'Este usuário não pode aprovar descontos.' };
  }
  return ok(prof.id, 'Desconto aprovado');
}

export async function proofUrl(path: string): Promise<string | null> {
  await requireProfile();
  const supabase = await createClient();
  const { data } = await supabase.storage.from('payment-proofs').createSignedUrl(path, 300);
  return data?.signedUrl ?? null;
}

/** Dados para compartilhar o pedido (link público + resumo para WhatsApp). */
export async function getOrderShare(id: string) {
  await requireProfile();
  const supabase = await createClient();
  const { data } = await supabase
    .from('orders')
    .select(
      'id, code, public_token, subtotal_cents, discount_cents, shipping_cents, total_cents, shipping_type, customers(name, trade_name, whatsapp), profiles(full_name), order_items(ref, name, color, size, qty, total_cents)',
    )
    .eq('id', id)
    .maybeSingle();
  return data;
}
