import Link from 'next/link';
import { Badge, Card, DataTable, Money } from '@/components/ui';
import { WhatsAppAction } from '@/components/customers/whatsapp-action';
import {
  SEGMENT_LABELS,
  SEGMENT_MESSAGES,
  SEGMENT_ORDER,
  SEGMENT_TONE,
  fillMessage,
  type RfmSegment,
} from '@/lib/rfm';
import { formatBRLCompact } from '@/lib/money';
import { formatDateBR } from '@/lib/dates';
import { cn } from '@/lib/cn';

export interface RfmRow {
  customer_id: string | null;
  name: string | null;
  trade_name: string | null;
  whatsapp: string | null;
  city: string | null;
  state: string | null;
  r: number | null;
  f: number | null;
  m: number | null;
  segment: string | null;
  recency_days: number | null;
  frequency: number | null;
  monetary_cents: number | null;
  last_contact_at: string | null;
}

/** Grade R × F + segmentos + lista com ação de WhatsApp. Server component (links por querystring). */
export function RfmView({
  rows,
  basePath,
  sellerFirstName,
  sp,
}: {
  rows: RfmRow[];
  basePath: string;
  sellerFirstName: string;
  sp: { seg?: string; r?: string; f?: string };
}) {
  const cell = (r: number, f: number) => rows.filter((x) => x.r === r && x.f === f);
  const maxCount = Math.max(
    1,
    ...[1, 2, 3, 4, 5].flatMap((r) => [1, 2, 3, 4, 5].map((f) => cell(r, f).length)),
  );
  const filtered = rows.filter(
    (x) =>
      (sp.seg ? x.segment === sp.seg : true) &&
      (sp.r ? x.r === Number(sp.r) : true) &&
      (sp.f ? x.f === Number(sp.f) : true),
  );
  const segCounts = SEGMENT_ORDER.map((s) => {
    const list = rows.filter((x) => x.segment === s);
    return { s, n: list.length, v: list.reduce((a, x) => a + Number(x.monetary_cents ?? 0), 0) };
  });
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-5">
        <Card
          title="Matriz R × F"
          subtitle="Recência (linhas) × frequência (colunas). Clique numa célula."
          className="lg:col-span-3"
        >
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-1">
              <thead>
                <tr>
                  <th className="w-10" />
                  {[1, 2, 3, 4, 5].map((f) => (
                    <th key={f} className="type-caption font-medium text-fg-muted">
                      F{f}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[5, 4, 3, 2, 1].map((r) => (
                  <tr key={r}>
                    <th className="type-caption font-medium text-fg-muted">R{r}</th>
                    {[1, 2, 3, 4, 5].map((f) => {
                      const list = cell(r, f);
                      const v = list.reduce((a, x) => a + Number(x.monetary_cents ?? 0), 0);
                      const intensity = list.length / maxCount;
                      const active = sp.r === String(r) && sp.f === String(f);
                      return (
                        <td key={f}>
                          <Link
                            href={`${basePath}?r=${r}&f=${f}`}
                            className={cn(
                              'flex h-16 flex-col items-center justify-center rounded-md border no-underline hover:no-underline',
                              active ? 'border-navy-800 ring-2 ring-navy-800' : 'border-transparent',
                            )}
                            style={{
                              background: `color-mix(in oklab, var(--navy-800) ${Math.round(intensity * 85)}%, var(--navy-50))`,
                              color: intensity > 0.45 ? 'var(--text-inverse)' : 'var(--text-primary)',
                            }}
                          >
                            <span className="font-display text-lg leading-none font-semibold">
                              {list.length}
                            </span>
                            <span className="mt-0.5 text-2xs opacity-80">R$ {formatBRLCompact(v)}</span>
                          </Link>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Segmentos" className="lg:col-span-2">
          <ul className="flex flex-col gap-1">
            {segCounts.map(({ s, n, v }) => (
              <li key={s}>
                <Link
                  href={`${basePath}?seg=${s}`}
                  className={cn(
                    'flex items-center justify-between rounded-md px-2 py-1.5 no-underline hover:bg-neutral-50 hover:no-underline',
                    sp.seg === s && 'bg-navy-50',
                  )}
                >
                  <Badge tone={SEGMENT_TONE[s]}>{SEGMENT_LABELS[s]}</Badge>
                  <span className="text-sm text-fg">
                    <b className="font-mono">{n}</b>{' '}
                    <span className="text-fg-muted">· R$ {formatBRLCompact(v)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card
        title={
          sp.seg ? SEGMENT_LABELS[sp.seg as RfmSegment] : sp.r ? `R${sp.r} × F${sp.f}` : 'Todos os clientes'
        }
        subtitle={
          sp.seg
            ? `Mensagem sugerida: “${SEGMENT_MESSAGES[sp.seg as RfmSegment].slice(0, 110)}…”`
            : `${filtered.length} clientes`
        }
        action={
          (sp.seg || sp.r) && (
            <Link href={basePath} className="type-caption">
              Limpar filtro
            </Link>
          )
        }
        padded={false}
        bodyClassName="px-4 pb-4"
      >
        <DataTable
          dense
          rows={filtered.map((x) => ({ ...x, id: x.customer_id! }))}
          columns={[
            {
              key: 'name',
              label: 'Cliente',
              render: (x) => (
                <Link href={`${basePath.replace('/rfm', '')}/${x.customer_id}`} className="font-semibold">
                  {x.trade_name || x.name}
                </Link>
              ),
            },
            {
              key: 'segment',
              label: 'Segmento',
              render: (x) => (
                <Badge tone={SEGMENT_TONE[x.segment as RfmSegment]}>
                  {SEGMENT_LABELS[x.segment as RfmSegment]}
                </Badge>
              ),
            },
            {
              key: 'rfm',
              label: 'R F M',
              hideOnMobile: true,
              render: (x) => (
                <span className="font-mono text-xs">
                  {x.r} {x.f} {x.m}
                </span>
              ),
            },
            { key: 'recency_days', label: 'Dias s/ comprar', align: 'right' },
            {
              key: 'monetary_cents',
              label: '12 meses',
              align: 'right',
              render: (x) => <Money cents={x.monetary_cents} />,
            },
            {
              key: 'last_contact_at',
              label: 'Último contato',
              hideOnMobile: true,
              render: (x) => formatDateBR(x.last_contact_at),
            },
            {
              key: 'wa',
              label: '',
              render: (x) => (
                <WhatsAppAction
                  customerId={x.customer_id!}
                  phone={x.whatsapp}
                  message={fillMessage(SEGMENT_MESSAGES[x.segment as RfmSegment], {
                    nome: x.name ?? '',
                    vendedora: sellerFirstName,
                  })}
                  label="WhatsApp"
                />
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}
