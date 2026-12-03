import { ArrowLeft, Printer } from 'lucide-react';
import { notFound } from 'next/navigation';
import { Badge, ButtonLink, Card, DataTable } from '@/components/ui';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { can, type Role } from '@/lib/roles';
import { formatDateTimeBR } from '@/lib/dates';
import { compareSizes } from '@/lib/sku';
import { MOVEMENT_LABELS } from '@/lib/stock';
import { ProductForm } from '../product-form';
import { loadProductFormData } from '../form-data';
import { ProductImages } from './product-images';
import { VariantsTable } from './variants-table';

export const metadata = { title: 'Produto' };

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireProfile('products.view');
  const role = profile.role as Role;
  const canEdit = can(role, 'products.edit');
  const canCost = can(role, 'products.cost');
  const supabase = await createClient();
  const { data: product } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
  if (!product) notFound();
  const [variants, images, cost, tiers, movements, formData] = await Promise.all([
    supabase
      .from('product_variants')
      .select(
        'id, color, size, sku, ean, min_stock, active, price_cents, stock_balances(on_hand, reserved, available)',
      )
      .eq('product_id', id),
    supabase
      .from('product_images')
      .select('id, url, path, is_cover, sort')
      .eq('product_id', id)
      .order('sort'),
    canCost
      ? supabase.from('product_costs').select('cost_cents').eq('product_id', id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from('product_price_tiers').select('min_qty, price_cents').eq('product_id', id).order('min_qty'),
    can(role, 'stock.move') || can(role, 'dashboard')
      ? supabase
          .from('stock_movements')
          .select(
            'id, type, qty, reference, note, created_at, product_variants!inner(product_id, sku), profiles(full_name)',
          )
          .eq('product_variants.product_id', id)
          .order('created_at', { ascending: false })
          .limit(40)
      : Promise.resolve({ data: [] }),
    canEdit ? loadProductFormData(profile.store_id, canCost) : Promise.resolve(null),
  ]);
  const vs = (variants.data ?? [])
    .map((v) => {
      const b = (v.stock_balances as unknown as {
        on_hand: number;
        reserved: number;
        available: number;
      } | null) ?? { on_hand: 0, reserved: 0, available: 0 };
      return {
        id: v.id,
        color: v.color,
        size: v.size,
        sku: v.sku,
        ean: v.ean,
        min_stock: v.min_stock,
        active: v.active,
        ...b,
      };
    })
    .sort((a, b) => a.color.localeCompare(b.color) || compareSizes(a.size, b.size));
  const colors = [...new Set(vs.filter((v) => v.active).map((v) => v.color))];
  const movs = (movements.data ?? []) as unknown as {
    id: string;
    type: keyof typeof MOVEMENT_LABELS;
    qty: number;
    reference: string | null;
    note: string | null;
    created_at: string;
    product_variants: { sku: string };
    profiles: { full_name: string } | null;
  }[];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ButtonLink href="/produtos" variant="ghost" iconLeft={ArrowLeft}>
          Produtos
        </ButtonLink>
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm text-fg-muted">{product.ref}</span>
          {!product.active && <Badge tone="neutral">Inativo</Badge>}
          <ButtonLink
            href={`/produtos/etiquetas?produto=${product.id}`}
            variant="secondary"
            iconLeft={Printer}
          >
            Etiquetas
          </ButtonLink>
        </div>
      </div>
      {canEdit && formData ? (
        <ProductForm
          {...formData}
          product={product}
          colors={colors}
          cost={cost.data?.cost_cents ?? null}
          tiers={tiers.data ?? []}
          canSeeCost={canCost}
        />
      ) : (
        <Card title={product.name} subtitle={product.ref} />
      )}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card
          title="Variações"
          subtitle="Saldo físico, reservado e disponível por cor e tamanho"
          className="lg:col-span-2"
        >
          <VariantsTable variants={vs} canEdit={canEdit} />
        </Card>
        <Card title="Fotos">
          <ProductImages
            productId={product.id}
            storeId={profile.store_id}
            images={images.data ?? []}
            canEdit={canEdit}
          />
        </Card>
      </div>
      {movs.length > 0 && (
        <Card title="Histórico de movimentações" subtitle="Tudo que entrou e saiu desta REF">
          <DataTable
            dense
            rows={movs.map((m) => ({ ...m, id: m.id }))}
            columns={[
              { key: 'created_at', label: 'Data', render: (m) => formatDateTimeBR(m.created_at) },
              {
                key: 'type',
                label: 'Tipo',
                render: (m) => (
                  <Badge tone={m.qty > 0 ? 'success' : 'neutral'}>{MOVEMENT_LABELS[m.type]}</Badge>
                ),
              },
              {
                key: 'sku',
                label: 'SKU',
                render: (m) => <span className="font-mono text-xs">{m.product_variants.sku}</span>,
              },
              {
                key: 'qty',
                label: 'Qtd.',
                align: 'right',
                render: (m) => (
                  <span className={m.qty > 0 ? 'text-positive' : ''}>{m.qty > 0 ? `+${m.qty}` : m.qty}</span>
                ),
              },
              { key: 'reference', label: 'Origem', hideOnMobile: true, render: (m) => m.reference ?? '—' },
              {
                key: 'user',
                label: 'Usuário',
                hideOnMobile: true,
                render: (m) => m.profiles?.full_name ?? '—',
              },
            ]}
          />
        </Card>
      )}
    </div>
  );
}
