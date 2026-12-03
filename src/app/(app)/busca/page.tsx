import Link from 'next/link';
import { Badge, Card, Money } from '@/components/ui';
import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { can, type Role } from '@/lib/roles';
import { STATUS_LABELS, STATUS_TONE, type OrderStatus } from '@/lib/orders';
import { formatPhoneBR } from '@/lib/whatsapp';
import { SearchBox } from './search-box';

export const metadata = { title: 'Busca' };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const profile = await requireProfile();
  const role = profile.role as Role;
  const q = ((await searchParams).q ?? '').trim();
  const supabase = await createClient();
  const t = q.replace(/[%,()]/g, '');
  const n = Number(t.replace(/\D/g, ''));
  const [orders, products, customers] = t
    ? await Promise.all([
        n
          ? supabase
              .from('orders')
              .select('id, code, status, total_cents, customers(name, trade_name)')
              .eq('number', n)
              .limit(5)
          : Promise.resolve({ data: [] }),
        supabase
          .from('products')
          .select('id, ref, name, wholesale_price_cents')
          .or(`ref.ilike.%${t}%,name.ilike.%${t}%`)
          .limit(10),
        can(role, 'customers.view_all')
          ? supabase
              .from('customers')
              .select('id, name, trade_name, whatsapp, city, state')
              .or(`name.ilike.%${t}%,trade_name.ilike.%${t}%,whatsapp.ilike.%${t.replace(/\D/g, '') || t}%`)
              .limit(10)
          : Promise.resolve({ data: [] }),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];
  return (
    <div className="flex flex-col gap-4">
      <SearchBox q={q} />
      {t && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card title="Pedidos">
            <ul className="flex flex-col gap-2">
              {(orders.data ?? []).map((o) => (
                <li key={o.id}>
                  <Link href={`/pedidos/${o.id}`} className="flex items-center justify-between text-sm">
                    <span className="font-mono font-semibold">{o.code}</span>
                    <Badge tone={STATUS_TONE[o.status as OrderStatus]}>
                      {STATUS_LABELS[o.status as OrderStatus]}
                    </Badge>
                    <Money cents={o.total_cents} />
                  </Link>
                </li>
              ))}
              {!orders.data?.length && (
                <li className="type-caption text-fg-muted">Digite o número do pedido.</li>
              )}
            </ul>
          </Card>
          <Card title="Produtos">
            <ul className="flex flex-col gap-2">
              {(products.data ?? []).map((p) => (
                <li key={p.id}>
                  <Link href={`/produtos/${p.id}`} className="flex justify-between text-sm">
                    <span>
                      <span className="font-mono text-xs text-fg-muted">{p.ref}</span> {p.name}
                    </span>
                    <Money cents={p.wholesale_price_cents} />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Clientes">
            <ul className="flex flex-col gap-2">
              {(customers.data ?? []).map((c) => (
                <li key={c.id}>
                  <Link href={`/clientes/${c.id}`} className="flex flex-col text-sm">
                    <b className="font-semibold">{c.trade_name || c.name}</b>
                    <span className="type-caption text-fg-muted">
                      {formatPhoneBR(c.whatsapp)} · {c.city}/{c.state}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </div>
  );
}
