import { NextResponse, type NextRequest } from 'next/server';
import { getProfile } from '@/lib/auth';
import { can, type Role } from '@/lib/roles';
import { REPORTS, buildReport, toCsv, toXlsx } from '@/lib/reports';
import { resolvePeriod } from '@/lib/period';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tipo: string }> }) {
  const { tipo } = await params;
  const profile = await getProfile();
  if (!profile) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
  const meta = REPORTS[tipo];
  if (!meta || !can(profile.role as Role, meta.perm))
    return NextResponse.json({ error: 'Sem permissão' }, { status: 403 });
  const sp = Object.fromEntries(req.nextUrl.searchParams);
  const p = resolvePeriod(sp, 'mes');
  const report = await buildReport(tipo, p.range.from, p.range.to);
  if (!report) return NextResponse.json({ error: 'Relatório inválido' }, { status: 404 });
  const name = `agatahub-${tipo}-${p.range.from}_a_${p.range.to}`;
  if (sp.formato === 'xlsx') {
    const buf = await toXlsx(report);
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${name}.xlsx"`,
      },
    });
  }
  return new NextResponse(toCsv(report), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${name}.csv"`,
    },
  });
}
