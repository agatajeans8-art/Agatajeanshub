import { FileSpreadsheet, FileText } from 'lucide-react';
import { ButtonLink, Card } from '@/components/ui';
import { PeriodPicker } from '@/components/dashboard/period-picker';
import { requireProfile } from '@/lib/auth';
import { resolvePeriod, type PeriodParams } from '@/lib/period';
import { REPORTS } from '@/lib/reports';

export const metadata = { title: 'Relatórios' };

export default async function ReportsPage({ searchParams }: { searchParams: Promise<PeriodParams> }) {
  await requireProfile('reports');
  const sp = await searchParams;
  const p = resolvePeriod(sp, 'mes');
  const qs = (fmt: string) =>
    new URLSearchParams({
      ...(Object.fromEntries(Object.entries(sp).filter(([, v]) => v)) as Record<string, string>),
      formato: fmt,
    }).toString();
  return (
    <div className="flex flex-col gap-4">
      <PeriodPicker preset={p.preset} compare={p.compare} range={p.range} cmp={p.cmp} />
      <p className="-mt-2 type-caption text-fg-muted">
        {p.label} · produtos, estoque e clientes refletem a posição atual.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Object.entries(REPORTS).map(([k, r]) => (
          <Card key={k} title={r.label} subtitle={r.description}>
            <div className="flex gap-2">
              <ButtonLink
                href={`/api/relatorios/${k}?${qs('xlsx')}`}
                variant="secondary"
                size="sm"
                iconLeft={FileSpreadsheet}
                target="_self"
              >
                XLSX
              </ButtonLink>
              <ButtonLink
                href={`/api/relatorios/${k}?${qs('csv')}`}
                variant="ghost"
                size="sm"
                iconLeft={FileText}
                target="_self"
              >
                CSV
              </ButtonLink>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
