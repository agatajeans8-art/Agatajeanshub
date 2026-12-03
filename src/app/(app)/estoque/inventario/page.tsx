import Link from 'next/link';
import { Badge, Card, DataTable } from '@/components/ui';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { formatDateTimeBR } from '@/lib/dates';
import { NewInventory } from './new-inventory';

export const metadata = { title: 'Inventário' };

const STATUS: Record<string, { label: string; tone: 'info' | 'warning' | 'success' | 'neutral' }> = {
  aberto: { label: 'Em contagem', tone: 'info' },
  em_aprovacao: { label: 'Aguardando aprovação', tone: 'warning' },
  aprovado: { label: 'Aprovado', tone: 'success' },
  cancelado: { label: 'Cancelado', tone: 'neutral' },
};

export default async function InventoryList() {
  await requireProfile('stock.move');
  const supabase = await createClient();
  const { data } = await supabase
    .from('inventory_counts')
    .select('id, name, status, created_at, approved_at, inventory_count_items(count)')
    .order('created_at', { ascending: false })
    .limit(50);
  const rows = (data ?? []).map((i) => ({
    ...i,
    items: (i.inventory_count_items as unknown as { count: number }[])[0]?.count ?? 0,
  }));
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card title="Contagens" className="lg:col-span-2" padded={false} bodyClassName="px-4 pb-4">
        <DataTable
          rows={rows}
          emptyText="Nenhum inventário ainda."
          columns={[
            {
              key: 'name',
              label: 'Nome',
              render: (r) => (
                <Link href={`/estoque/inventario/${r.id}`} className="font-medium">
                  {r.name}
                </Link>
              ),
            },
            {
              key: 'status',
              label: 'Situação',
              render: (r) => (
                <Badge tone={STATUS[r.status]?.tone ?? 'neutral'}>
                  {STATUS[r.status]?.label ?? r.status}
                </Badge>
              ),
            },
            { key: 'items', label: 'Itens', align: 'right' },
            { key: 'created_at', label: 'Aberto em', render: (r) => formatDateTimeBR(r.created_at) },
          ]}
        />
      </Card>
      <NewInventory />
    </div>
  );
}
