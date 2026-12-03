import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/cn';

export const PAGE_SIZE = 50;

export function pageParams(raw: string | undefined) {
  const page = Math.max(1, Number(raw) || 1);
  return { page, from: (page - 1) * PAGE_SIZE, to: page * PAGE_SIZE - 1 };
}

/** Paginação por link (funciona em Server Components). Mantém os demais filtros da URL. */
export function Pagination({
  page,
  total,
  path,
  params,
}: {
  page: number;
  total: number;
  path: string;
  params: Record<string, string | undefined>;
}) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (pages <= 1)
    return (
      <p className="type-caption text-fg-muted">
        {total} registro{total === 1 ? '' : 's'}
      </p>
    );
  const href = (p: number) => {
    const q = new URLSearchParams(
      Object.entries(params).filter(([k, v]) => v && k !== 'pagina') as [string, string][],
    );
    if (p > 1) q.set('pagina', String(p));
    const s = q.toString();
    return s ? `${path}?${s}` : path;
  };
  const btn =
    'inline-flex h-8 items-center gap-1 rounded-pill border border-line bg-card px-3 font-ui text-sm no-underline hover:no-underline hover:bg-neutral-50';
  return (
    <nav aria-label="Paginação" className="flex flex-wrap items-center justify-between gap-2">
      <span className="type-caption text-fg-muted">
        {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} de {total}
      </span>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className={btn} scroll={false}>
            <ChevronLeft size={14} /> Anterior
          </Link>
        ) : (
          <span className={cn(btn, 'pointer-events-none opacity-45')}>
            <ChevronLeft size={14} /> Anterior
          </span>
        )}
        <span className="font-mono text-xs text-fg-muted">
          {page}/{pages}
        </span>
        {page < pages ? (
          <Link href={href(page + 1)} className={btn} scroll={false}>
            Próxima <ChevronRight size={14} />
          </Link>
        ) : (
          <span className={cn(btn, 'pointer-events-none opacity-45')}>
            Próxima <ChevronRight size={14} />
          </span>
        )}
      </div>
    </nav>
  );
}
