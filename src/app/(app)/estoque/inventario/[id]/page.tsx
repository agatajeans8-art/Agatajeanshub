import { notFound } from 'next/navigation';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { can, type Role } from '@/lib/roles';
import { compareSizes } from '@/lib/sku';
import { InventoryCount } from './inventory-count';

export const metadata = { title: 'Contagem' };

export default async function InventoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireProfile('stock.move');
  const supabase = await createClient();
  const { data: inv } = await supabase.from('inventory_counts').select('*').eq('id', id).maybeSingle();
  if (!inv) notFound();
  const { data: items } = await supabase
    .from('inventory_count_items')
    .select('id, variant_id, expected, counted, product_variants(sku, ean, color, size, products(ref, name))')
    .eq('inventory_id', id)
    .limit(5000);
  const rows = (items ?? [])
    .map((i) => {
      const v = i.product_variants as unknown as {
        sku: string;
        ean: string;
        color: string;
        size: string;
        products: { ref: string; name: string };
      };
      return {
        id: i.id,
        variant_id: i.variant_id,
        expected: i.expected,
        counted: i.counted,
        sku: v.sku,
        ean: v.ean,
        color: v.color,
        size: v.size,
        ref: v.products.ref,
        name: v.products.name,
      };
    })
    .sort(
      (a, b) => a.ref.localeCompare(b.ref) || a.color.localeCompare(b.color) || compareSizes(a.size, b.size),
    );
  return (
    <InventoryCount
      inventory={{ id: inv.id, name: inv.name, status: inv.status }}
      items={rows}
      canApprove={can(profile.role as Role, 'stock.approve')}
    />
  );
}
