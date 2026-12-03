import { NextResponse, type NextRequest } from 'next/server';
import { getProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { buildLabelsPdf, type LabelItem } from '@/lib/pdf/labels';

/** GET /api/etiquetas?v=variantId:copias,variantId:copias&formato=rolo|a4 */
export async function GET(req: NextRequest) {
  const profile = await getProfile();
  if (!profile) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
  const sp = req.nextUrl.searchParams;
  const pairs = (sp.get('v') ?? '')
    .split(',')
    .map((x) => x.split(':'))
    .filter((p) => p[0] && /^[0-9a-f-]{36}$/.test(p[0]));
  if (!pairs.length) return NextResponse.json({ error: 'Nenhuma variação' }, { status: 400 });
  const copies = new Map(pairs.map(([id, n]) => [id!, Math.min(500, Math.max(0, Number(n) || 1))]));
  const supabase = await createClient();
  const { data } = await supabase
    .from('product_variants')
    .select('id, color, size, sku, ean, price_cents, products!inner(ref, name, wholesale_price_cents)')
    .in('id', [...copies.keys()]);
  const items: LabelItem[] = (data ?? []).map((v) => {
    const p = v.products as unknown as { ref: string; name: string; wholesale_price_cents: number };
    return {
      ref: p.ref,
      name: p.name,
      color: v.color,
      size: v.size,
      sku: v.sku,
      ean: v.ean,
      price_cents: v.price_cents ?? p.wholesale_price_cents,
      copies: copies.get(v.id) ?? 1,
    };
  });
  items.sort(
    (a, b) => a.ref.localeCompare(b.ref) || a.color.localeCompare(b.color) || a.size.localeCompare(b.size),
  );
  const bytes = await buildLabelsPdf(items, sp.get('formato') === 'a4' ? 'a4' : 'rolo');
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="etiquetas-agata.pdf"',
    },
  });
}
