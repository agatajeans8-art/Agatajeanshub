import { Grid3x3, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { Badge, ButtonLink, Card, DataTable, Money } from '@/components/ui';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { SEGMENT_LABELS, SEGMENT_TONE, type RfmSegment } from '@/lib/rfm';
import { ORIGIN_LABELS } from '@/lib/labels';
import { formatDateBR } from '@/lib/dates';
import { formatPhoneBR } from '@/lib/whatsapp';
import { CustomerFilters } from './customer-filters';

export const metadata = { title: 'Clientes' };

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; vendedora?: string; uf?: string; origem?: string; segmento?: string }>;
}) {
  await requireProfile('customers.view_all');
  const sp = await searchParams;
  const supabase = await createClient();
  let q = supabase
    .from('customers')
    .select(
      'id, name, trade_name, whatsapp, city, state, origin, seller_id, last_order_at, created_at, profiles!customers_seller_id_fkey(full_name)',
    )
    .order('name')
    .limit(500);
  if (sp.q) {
    const t = sp.q.replace(/[%,()]/g, '');
    q = q.or(
      `name.ilike.%${t}%,trade_name.ilike.%${t}%,whatsapp.ilike.%${t.replace(/\D/g, '') || t}%,city.ilike.%${t}%`,
    );
  }
  if (sp.vendedora) q = q.eq('seller_id', sp.vendedora);
  if (sp.uf) q = q.eq('state', sp.uf);
  if (sp.origem) q = q.eq('origin', sp.origem as never);
  const [{ data: customers }, { data: rfm }, { data: sellers }] = await Promise.all([
    q,
    supabase.from('v_rfm').select('customer_id, segment, lifetime_cents, lifetime_orders'),
    supabase.from('profiles').select('id, full_name').eq('role', 'vendedora').order('full_name'),
  ]);
  const seg = new Map((rfm ?? []).map((r) => [r.customer_id, r]));
  let rows = (customers ?? []).map((c) => ({
    ...c,
    seller: (c.profiles as unknown as { full_name: string } | null)?.full_name ?? '—',
    segment: seg.get(c.id)?.segment as RfmSegment | undefined,
    lifetime: Number(seg.get(c.id)?.lifetime_cents ?? 0),
    orders: Number(seg.get(c.id)?.lifetime_orders ?? 0),
  }));
  if (sp.segmento) rows = rows.filter((r) => r.segment === sp.segmento);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CustomerFilters sellers={sellers ?? []} />
        <div className="flex gap-2">
          <ButtonLink href="/clientes/rfm" variant="secondary" iconLeft={Grid3x3}>
            Matriz RFM
          </ButtonLink>
          <ButtonLink href="/clientes/novo" iconLeft={UserPlus}>
            Nova cliente
          </ButtonLink>
        </div>
      </div>
      <Card padded={false} className="p-4">
        <DataTable
          rows={rows}
          columns={[
            {
              key: 'name',
              label: 'Cliente',
              render: (c) => (
                <Link href={`/clientes/${c.id}`} className="flex flex-col no-underline">
                  <span className="font-semibold text-fg">{c.trade_name || c.name}</span>
                  <span className="type-caption text-fg-muted">
                    {c.trade_name ? c.name : formatPhoneBR(c.whatsapp)}
                  </span>
                </Link>
              ),
            },
            {
              key: 'city',
              label: 'Cidade',
              hideOnMobile: true,
              render: (c) => (c.city ? `${c.city}/${c.state}` : '—'),
            },
            {
              key: 'segment',
              label: 'Segmento',
              render: (c) =>
                c.segment ? (
                  <Badge tone={SEGMENT_TONE[c.segment]}>{SEGMENT_LABELS[c.segment]}</Badge>
                ) : (
                  <Badge tone="neutral">Sem compra</Badge>
                ),
            },
            { key: 'seller', label: 'Vendedora', hideOnMobile: true },
            {
              key: 'origin',
              label: 'Origem',
              hideOnMobile: true,
              render: (c) => ORIGIN_LABELS[c.origin] ?? c.origin,
            },
            { key: 'orders', label: 'Pedidos', align: 'right', hideOnMobile: true },
            {
              key: 'lifetime',
              label: 'Total comprado',
              align: 'right',
              render: (c) => <Money cents={c.lifetime} />,
            },
            {
              key: 'last_order_at',
              label: 'Última compra',
              align: 'right',
              render: (c) => formatDateBR(c.last_order_at),
            },
          ]}
        />
      </Card>
    </div>
  );
}
