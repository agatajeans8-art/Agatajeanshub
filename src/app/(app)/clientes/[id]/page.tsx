import { ArrowLeft, CalendarClock, Plus, Repeat, ShoppingBag, Wallet } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, ButtonLink, Card, DataTable, HBarList, Money, StatCard } from '@/components/ui';
import { WhatsAppAction } from '@/components/customers/whatsapp-action';
import { requireProfile } from '@/lib/auth';
import { loadCustomerProfile } from '@/lib/customer-insights';
import { SEGMENT_LABELS, SEGMENT_MESSAGES, SEGMENT_TONE, fillMessage, type RfmSegment } from '@/lib/rfm';
import { STATUS_LABELS, STATUS_TONE, type OrderStatus } from '@/lib/orders';
import { ORIGIN_LABELS, CHANNEL_LABELS } from '@/lib/labels';
import { formatBRL } from '@/lib/money';
import { diffDays, formatDateBR, formatDateTimeBR, today } from '@/lib/dates';
import { formatPhoneBR } from '@/lib/whatsapp';
import { formatDocument } from '@/lib/doc';
import { ConsentToggle } from './consent-toggle';

export const metadata = { title: 'Cliente' };

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await requireProfile();
  const data = await loadCustomerProfile(id);
  if (!data) notFound();
  const { customer: c, stats, rfm, orders } = data;
  const seg = rfm?.segment as RfmSegment | undefined;
  const seller = (c.profiles as unknown as { full_name: string } | null)?.full_name;
  const msg = fillMessage(SEGMENT_MESSAGES[seg ?? 'novos'], {
    nome: c.name,
    vendedora: profile.full_name.split(' ')[0],
  });
  const base = profile.role === 'vendedora' ? '/vendedora' : '';
  const late = stats.nextPurchase ? diffDays(stats.nextPurchase, today()) : null;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ButtonLink href={base ? '/vendedora/clientes' : '/clientes'} variant="ghost" iconLeft={ArrowLeft}>
          Clientes
        </ButtonLink>
        <div className="flex flex-wrap gap-2">
          <WhatsAppAction customerId={c.id} phone={c.whatsapp} message={msg} size="md" />
          <ButtonLink href={`${base || ''}${base ? '/novo' : '/pedidos/novo'}`} iconLeft={Plus}>
            Novo pedido
          </ButtonLink>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <div className="flex flex-col gap-1">
            <h2 className="type-h2">{c.trade_name || c.name}</h2>
            {c.trade_name && <span className="text-fg-muted">{c.name}</span>}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {seg ? (
                <Badge tone={SEGMENT_TONE[seg]}>{SEGMENT_LABELS[seg]}</Badge>
              ) : (
                <Badge tone="neutral">Sem compra</Badge>
              )}
              <Badge tone="neutral" dot={false}>
                {ORIGIN_LABELS[c.origin] ?? c.origin}
              </Badge>
              {c.tags.map((t) => (
                <Badge key={t} tone="brand" dot={false}>
                  {t}
                </Badge>
              ))}
            </div>
            <dl className="mt-3 flex flex-col gap-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-fg-muted">WhatsApp</dt>
                <dd>{formatPhoneBR(c.whatsapp)}</dd>
              </div>
              {c.document && (
                <div className="flex justify-between">
                  <dt className="text-fg-muted">CPF/CNPJ</dt>
                  <dd>{formatDocument(c.document)}</dd>
                </div>
              )}
              {c.email && (
                <div className="flex justify-between">
                  <dt className="text-fg-muted">E-mail</dt>
                  <dd className="truncate">{c.email}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-fg-muted">Cidade</dt>
                <dd>{c.city ? `${c.city}/${c.state}` : '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-fg-muted">Vendedora</dt>
                <dd>{seller ?? '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-fg-muted">Cliente desde</dt>
                <dd>{formatDateBR(c.created_at)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-fg-muted">Último contato</dt>
                <dd>{formatDateBR(c.last_contact_at)}</dd>
              </div>
            </dl>
            <div className="mt-3 border-t border-line-subtle pt-3">
              <ConsentToggle customerId={c.id} granted={c.marketing_consent} />
            </div>
            {data.attribution.length > 0 && (
              <div className="mt-3 rounded-md bg-sunken p-2.5 type-caption">
                <b>Atribuição:</b>{' '}
                {data.attribution
                  .map(
                    (a) => a.campaign_name || a.utm_campaign || (a.ctwa_clid ? 'Click-to-WhatsApp' : 'Meta'),
                  )
                  .join(', ')}
              </div>
            )}
          </div>
        </Card>
        <div className="grid grid-cols-2 gap-3 lg:col-span-2 lg:grid-cols-3">
          <StatCard
            variant="card"
            icon={ShoppingBag}
            label="Pedidos pagos"
            value={stats.orders}
            caption={`${stats.pieces} peças`}
          />
          <StatCard variant="card" icon={Wallet} label="Total comprado" value={formatBRL(stats.revenue)} />
          <StatCard variant="card" label="Ticket médio" value={formatBRL(stats.avgTicket)} />
          <StatCard
            variant="card"
            icon={Repeat}
            label="Intervalo médio"
            value={stats.avgGap ?? '—'}
            suffix={stats.avgGap ? 'dias' : undefined}
          />
          <StatCard
            variant="card"
            label="Última compra"
            value={formatDateBR(stats.last)}
            caption={rfm ? `há ${rfm.recency_days} dias` : undefined}
          />
          <StatCard
            variant="card"
            icon={CalendarClock}
            label="Próxima compra prevista"
            value={formatDateBR(stats.nextPurchase)}
            caption={
              late !== null
                ? late > 0
                  ? `${late} dias de atraso`
                  : `em ${-late} dias`
                : 'Precisa de 2 compras'
            }
          />
          <Card title="Tamanhos mais comprados" className="col-span-2 lg:col-span-1">
            <HBarList items={stats.sizes} formatValue={(v) => `${v} pç`} />
          </Card>
          <Card title="Peças favoritas" className="col-span-2">
            <ul className="flex flex-col gap-1.5 text-sm">
              {stats.topRefs.map((r) => (
                <li key={r.ref} className="flex justify-between">
                  <span>
                    <span className="font-mono text-xs text-fg-muted">{r.ref}</span> {r.name}
                  </span>
                  <b className="font-mono">{r.qty} pç</b>
                </li>
              ))}
              {!stats.topRefs.length && <li className="type-caption text-fg-muted">Sem compras ainda.</li>}
            </ul>
            {stats.topWashes.length > 0 && (
              <p className="mt-3 type-caption text-fg-muted">
                Lavagens: {stats.topWashes.map((w) => `${w.label} (${w.value})`).join(' · ')}
              </p>
            )}
          </Card>
        </div>
      </div>
      <Card title="Histórico de pedidos" padded={false} bodyClassName="px-4 pb-4">
        <DataTable
          dense
          rows={orders.map((o) => ({ ...o }))}
          emptyText="Nenhum pedido ainda."
          columns={[
            {
              key: 'code',
              label: 'Pedido',
              render: (o) => (
                <Link
                  href={`${base ? '/vendedora/pedidos' : '/pedidos'}/${o.id}`}
                  className="font-mono font-semibold"
                >
                  {o.code}
                </Link>
              ),
            },
            { key: 'created_at', label: 'Data', render: (o) => formatDateTimeBR(o.paid_at ?? o.created_at) },
            { key: 'channel', label: 'Canal', hideOnMobile: true, render: (o) => CHANNEL_LABELS[o.channel] },
            {
              key: 'status',
              label: 'Status',
              render: (o) => (
                <Badge tone={STATUS_TONE[o.status as OrderStatus]}>
                  {STATUS_LABELS[o.status as OrderStatus]}
                </Badge>
              ),
            },
            { key: 'items_count', label: 'Peças', align: 'right' },
            {
              key: 'total_cents',
              label: 'Total',
              align: 'right',
              render: (o) => <Money cents={o.total_cents} />,
            },
          ]}
        />
      </Card>
    </div>
  );
}
