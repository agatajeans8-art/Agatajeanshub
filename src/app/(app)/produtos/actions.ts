'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { type ActionResult, fail, ok } from '@/lib/action';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { can, type Role } from '@/lib/roles';
import { buildSku } from '@/lib/sku';

const productSchema = z.object({
  id: z.string().uuid().optional(),
  ref: z
    .string()
    .trim()
    .min(1, 'Informe a REF')
    .max(20)
    .transform((s) => s.toUpperCase()),
  name: z.string().trim().min(2, 'Informe o nome comercial'),
  category_id: z.string().uuid().nullable().optional(),
  collection_id: z.string().uuid().nullable().optional(),
  supplier_id: z.string().uuid().nullable().optional(),
  grid_id: z.string().uuid({ message: 'Escolha a grade' }),
  fit: z.string().trim().nullable().optional(),
  fabric: z.string().trim().nullable().optional(),
  wash: z.string().trim().nullable().optional(),
  description: z.string().trim().nullable().optional(),
  ncm: z
    .string()
    .trim()
    .regex(/^\d{8}$|^$/, 'NCM tem 8 dígitos')
    .nullable()
    .optional(),
  wholesale_price_cents: z.number().int().min(0),
  closed_grid_discount_bps: z.number().int().min(0).max(10000),
  min_stock: z.number().int().min(0),
  active: z.boolean(),
  cost_cents: z.number().int().min(0).optional(),
  colors: z.array(z.string().trim().min(1)).min(1, 'Informe ao menos uma cor/lavagem'),
  tiers: z
    .array(z.object({ min_qty: z.number().int().positive(), price_cents: z.number().int().min(0) }))
    .optional(),
});

export type ProductInput = z.input<typeof productSchema>;

export async function saveProduct(
  input: ProductInput,
): Promise<ActionResult<{ id: string; created: number }>> {
  const profile = await requireProfile('products.edit');
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Dados inválidos' };
  const d = parsed.data;
  const supabase = await createClient();
  try {
    const row = {
      store_id: profile.store_id,
      ref: d.ref,
      name: d.name,
      category_id: d.category_id || null,
      collection_id: d.collection_id || null,
      supplier_id: d.supplier_id || null,
      grid_id: d.grid_id,
      fit: d.fit || null,
      fabric: d.fabric || null,
      wash: d.wash || d.colors[0] || null,
      description: d.description || null,
      ncm: d.ncm || null,
      wholesale_price_cents: d.wholesale_price_cents,
      closed_grid_discount_bps: d.closed_grid_discount_bps,
      min_stock: d.min_stock,
      active: d.active,
    };
    let id = d.id;
    if (id) {
      const { error } = await supabase.from('products').update(row).eq('id', id);
      if (error) throw error;
    } else {
      const { data, error } = await supabase.from('products').insert(row).select('id').single();
      if (error) throw error;
      id = data.id;
    }
    if (d.cost_cents !== undefined && can(profile.role as Role, 'products.cost')) {
      const { error } = await supabase
        .from('product_costs')
        .upsert({ product_id: id, store_id: profile.store_id, cost_cents: d.cost_cents });
      if (error) throw error;
    }
    if (d.tiers) {
      await supabase.from('product_price_tiers').delete().eq('product_id', id);
      if (d.tiers.length) {
        const { error } = await supabase
          .from('product_price_tiers')
          .insert(d.tiers.map((t) => ({ ...t, product_id: id!, store_id: profile.store_id })));
        if (error) throw error;
      }
    }
    // gera variações que faltam (cor × tamanho da grade)
    const [{ data: grid }, { data: existing }] = await Promise.all([
      supabase.from('size_grids').select('sizes').eq('id', d.grid_id).single(),
      supabase.from('product_variants').select('id, color, size, active').eq('product_id', id),
    ]);
    const sizes = grid?.sizes ?? [];
    const have = new Set((existing ?? []).map((v) => `${v.color}|${v.size}`));
    const toCreate = d.colors.flatMap((color) =>
      sizes
        .filter((size) => !have.has(`${color}|${size}`))
        .map((size) => ({
          store_id: profile.store_id,
          product_id: id!,
          color,
          size,
          sku: buildSku(d.ref, color, size),
          ean: '',
          min_stock: Math.max(1, Math.round(d.min_stock / Math.max(1, sizes.length * d.colors.length))),
        })),
    );
    if (toCreate.length) {
      const { error } = await supabase.from('product_variants').insert(toCreate);
      if (error) throw error;
    }
    // reativa cores que voltaram; desativa as removidas (não apaga: preserva histórico)
    const colorSet = new Set(d.colors);
    const deactivate = (existing ?? []).filter((v) => !colorSet.has(v.color) && v.active).map((v) => v.id);
    const reactivate = (existing ?? []).filter((v) => colorSet.has(v.color) && !v.active).map((v) => v.id);
    if (deactivate.length)
      await supabase.from('product_variants').update({ active: false }).in('id', deactivate);
    if (reactivate.length)
      await supabase.from('product_variants').update({ active: true }).in('id', reactivate);
    revalidatePath('/produtos');
    return ok({ id: id!, created: toCreate.length }, 'Produto salvo');
  } catch (e) {
    return fail(e);
  }
}

export async function updateVariant(
  id: string,
  patch: { min_stock?: number; active?: boolean; price_cents?: number | null },
): Promise<ActionResult> {
  await requireProfile('products.edit');
  const supabase = await createClient();
  const { error } = await supabase.from('product_variants').update(patch).eq('id', id);
  if (error) return fail(error);
  return ok();
}

export async function addProductImage(productId: string, path: string, url: string): Promise<ActionResult> {
  const profile = await requireProfile('products.edit');
  const supabase = await createClient();
  const { count } = await supabase
    .from('product_images')
    .select('id', { count: 'exact', head: true })
    .eq('product_id', productId);
  const isCover = !count;
  const { error } = await supabase.from('product_images').insert({
    product_id: productId,
    store_id: profile.store_id,
    path,
    url,
    sort: count ?? 0,
    is_cover: isCover,
  });
  if (error) return fail(error);
  if (isCover) await supabase.from('products').update({ cover_image_url: url }).eq('id', productId);
  revalidatePath(`/produtos/${productId}`);
  return ok();
}

export async function setCoverImage(productId: string, imageId: string): Promise<ActionResult> {
  await requireProfile('products.edit');
  const supabase = await createClient();
  const { data: img } = await supabase.from('product_images').select('url').eq('id', imageId).single();
  await supabase.from('product_images').update({ is_cover: false }).eq('product_id', productId);
  await supabase.from('product_images').update({ is_cover: true }).eq('id', imageId);
  const { error } = await supabase
    .from('products')
    .update({ cover_image_url: img?.url ?? null })
    .eq('id', productId);
  if (error) return fail(error);
  revalidatePath(`/produtos/${productId}`);
  return ok();
}

export async function removeProductImage(productId: string, imageId: string): Promise<ActionResult> {
  await requireProfile('products.edit');
  const supabase = await createClient();
  const { data: img } = await supabase
    .from('product_images')
    .select('path, is_cover')
    .eq('id', imageId)
    .single();
  if (img?.path) await supabase.storage.from('product-images').remove([img.path]);
  await supabase.from('product_images').delete().eq('id', imageId);
  if (img?.is_cover) {
    const { data: next } = await supabase
      .from('product_images')
      .select('id, url')
      .eq('product_id', productId)
      .order('sort')
      .limit(1)
      .maybeSingle();
    await supabase
      .from('products')
      .update({ cover_image_url: next?.url ?? null })
      .eq('id', productId);
    if (next) await supabase.from('product_images').update({ is_cover: true }).eq('id', next.id);
  }
  revalidatePath(`/produtos/${productId}`);
  return ok();
}

/** Busca variação por código (EAN ou SKU) — usada no PDV, bipagem e entrada de estoque. */
export async function findVariantByCode(code: string) {
  await requireProfile();
  const supabase = await createClient();
  const c = code.trim().toUpperCase();
  const { data } = await supabase
    .from('product_variants')
    .select(
      'id, sku, ean, color, size, price_cents, product_id, products!inner(ref, name, wholesale_price_cents, cover_image_url, closed_grid_discount_bps, grid_id), stock_balances(available, on_hand)',
    )
    .or(`ean.eq.${c.replace(/[^0-9A-Z-]/g, '')},sku.eq.${c.replace(/[^0-9A-Z-]/g, '')}`)
    .eq('active', true)
    .maybeSingle();
  return data;
}

/** Busca de produtos (REF/nome) com variações e disponível — para PDV, pedidos e estoque. */
export async function searchProducts(term: string, limit = 12) {
  await requireProfile();
  const supabase = await createClient();
  const t = term.trim().replace(/[%,()]/g, '');
  let q = supabase
    .from('products')
    .select(
      'id, ref, name, wholesale_price_cents, closed_grid_discount_bps, cover_image_url, grid_id, product_price_tiers(min_qty, price_cents), product_variants(id, sku, ean, color, size, active, price_cents, stock_balances(available, on_hand))',
    )
    .eq('active', true)
    .order('ref')
    .limit(limit);
  if (t) q = q.or(`ref.ilike.%${t}%,name.ilike.%${t}%`);
  const { data } = await q;
  return data ?? [];
}
