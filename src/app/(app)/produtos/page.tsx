import { Plus, Printer, Shirt } from 'lucide-react';
import Link from 'next/link';
import { Badge, ButtonLink, Card, EmptyState, Money } from '@/components/ui';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { can, type Role } from '@/lib/roles';
import { ProductFilters } from './product-filters';

export const metadata = { title: 'Produtos' };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string; status?: string }>;
}) {
  const profile = await requireProfile('products.view');
  const sp = await searchParams;
  const supabase = await createClient();
  let query = supabase
    .from('products')
    .select(
      'id, ref, name, fit, wash, wholesale_price_cents, active, cover_image_url, category_id, categories(name), product_variants(count)',
    )
    .order('ref');
  if (sp.q)
    query = query.or(`ref.ilike.%${sp.q.replace(/[%,]/g, '')}%,name.ilike.%${sp.q.replace(/[%,]/g, '')}%`);
  if (sp.cat) query = query.eq('category_id', sp.cat);
  if (sp.status !== 'todos') query = query.eq('active', sp.status !== 'inativos');
  const [{ data: products }, { data: cats }, { data: perf }] = await Promise.all([
    query.limit(300),
    supabase.from('categories').select('id, name').order('sort'),
    supabase.from('v_product_performance').select('product_id, available, on_hand, qty_30d'),
  ]);
  const stock = new Map((perf ?? []).map((p) => [p.product_id, p]));
  const canEdit = can(profile.role as Role, 'products.edit');
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ProductFilters categories={cats ?? []} />
        <div className="flex gap-2">
          <ButtonLink href="/produtos/etiquetas" variant="secondary" iconLeft={Printer}>
            Etiquetas
          </ButtonLink>
          {canEdit && (
            <ButtonLink href="/produtos/novo" iconLeft={Plus}>
              Novo produto
            </ButtonLink>
          )}
        </div>
      </div>
      {!products?.length ? (
        <Card>
          <EmptyState
            icon={Shirt}
            title="Nenhum produto encontrado"
            description="Cadastre a primeira referência com a grade de tamanhos e lavagens."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => {
            const s = stock.get(p.id);
            const variants = (p.product_variants as unknown as { count: number }[])[0]?.count ?? 0;
            const available = Number(s?.available ?? 0);
            return (
              <Link key={p.id} href={`/produtos/${p.id}`} className="group no-underline hover:no-underline">
                <article className="flex h-full gap-3 rounded-card border border-line-subtle bg-card p-3 shadow-xs transition-shadow duration-[var(--dur-base)] group-hover:shadow-md">
                  <div className="size-20 flex-none overflow-hidden rounded-md bg-neutral-100">
                    {p.cover_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.cover_image_url} alt={p.name} className="size-full object-cover" />
                    ) : (
                      <div className="flex size-full items-center justify-center text-fg-subtle">
                        <Shirt size={28} strokeWidth={1.5} />
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-fg-muted">{p.ref}</span>
                      {!p.active && (
                        <Badge tone="neutral" size="sm">
                          Inativo
                        </Badge>
                      )}
                    </div>
                    <span className="truncate font-ui text-md font-semibold text-fg">{p.name}</span>
                    <span className="type-caption text-fg-muted">
                      {(p.categories as unknown as { name: string } | null)?.name ?? 'Sem categoria'} ·{' '}
                      {variants} variações
                    </span>
                    <div className="mt-auto flex items-center justify-between gap-2">
                      <Money
                        cents={p.wholesale_price_cents}
                        className="font-display text-lg font-medium text-fg"
                      />
                      <Badge
                        tone={available <= 0 ? 'danger' : available < 20 ? 'warning' : 'neutral'}
                        size="sm"
                      >
                        {available} disp.
                      </Badge>
                    </div>
                  </div>
                </article>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
