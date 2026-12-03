'use client';

import { ChevronRight, Clock, Package, Store, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { Badge, useToast } from '@/components/ui';
import { changeOrderStatus } from '@/app/(app)/pedidos/actions';
import { createClient } from '@/lib/supabase/client';
import {
  ORDER_FLOW,
  STATUS_LABELS,
  STATUS_TONE,
  canTransition,
  nextStatus,
  type OrderStatus,
} from '@/lib/orders';
import { formatBRL } from '@/lib/money';
import { formatDateTimeBR } from '@/lib/dates';
import { cn } from '@/lib/cn';

export interface KanbanOrder {
  id: string;
  code: string;
  status: OrderStatus;
  channel: 'pdv' | 'whatsapp';
  total_cents: number;
  items_count: number;
  created_at: string;
  customer: string | null;
  seller: string | null;
  tracking_code: string | null;
}

// ---- Realtime de pedidos: UMA assinatura compartilhada, com contagem de uso e limpeza ao sair ----
type Listener = () => void;
const listeners = new Set<Listener>();
let channel: { unsubscribe: () => unknown } | null = null;
let pending = false;
let timer: ReturnType<typeof setTimeout> | null = null;

function notify() {
  if (typeof document !== 'undefined' && document.hidden) {
    pending = true; // aba em segundo plano: recarrega quando voltar
    return;
  }
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => listeners.forEach((l) => l()), 2000); // agrupa rajadas de mudanças
}

function onVisible() {
  if (!document.hidden && pending) {
    pending = false;
    notify();
  }
}

function subscribe(l: Listener) {
  listeners.add(l);
  if (!channel) {
    try {
      const supabase = createClient();
      const ch = supabase
        .channel('orders-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, notify)
        .subscribe();
      channel = { unsubscribe: () => supabase.removeChannel(ch) };
      document.addEventListener('visibilitychange', onVisible);
    } catch {
      // sem Supabase configurado
    }
  }
  return () => {
    listeners.delete(l);
    if (!listeners.size && channel) {
      channel.unsubscribe();
      channel = null;
      if (timer) clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    }
  };
}

/** Recarrega os dados quando pedidos mudam (Realtime respeita a RLS do usuário). */
export function useOrdersRealtime() {
  const router = useRouter();
  useEffect(() => subscribe(() => router.refresh()), [router]);
}

export function OrdersKanban({
  orders,
  basePath = '/pedidos',
  columns = ORDER_FLOW,
  allowedTargets,
}: {
  orders: KanbanOrder[];
  basePath?: string;
  columns?: OrderStatus[];
  /** status para onde este perfil pode mover (o banco valida de novo) */
  allowedTargets?: OrderStatus[];
}) {
  useOrdersRealtime();
  const toast = useToast();
  const router = useRouter();
  // mudanças otimistas por cima dos dados do servidor
  const [overrides, setOverrides] = useState<Record<string, OrderStatus>>({});
  const items = orders.map((o) => (overrides[o.id] ? { ...o, status: overrides[o.id]! } : o));
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<OrderStatus | null>(null);
  const [, start] = useTransition();

  const move = (id: string, to: OrderStatus) => {
    const o = items.find((x) => x.id === id);
    if (!o || o.status === to) return;
    if (allowedTargets && !allowedTargets.includes(to))
      return void toast.warning('Seu perfil não pode mover para esta etapa');
    if (!canTransition(o.status, to) && !(to === 'pago'))
      return void toast.warning(
        'Mova uma etapa por vez',
        `${STATUS_LABELS[o.status]} → ${STATUS_LABELS[to]}`,
      );
    setOverrides((x) => ({ ...x, [id]: to }));
    start(async () => {
      const r = await changeOrderStatus(id, to);
      if (!r.ok) toast.error('Não foi possível mover', r.error);
      else toast.success(`${o.code} → ${STATUS_LABELS[to]}`);
      router.refresh();
      setOverrides((x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== id)));
    });
  };

  return (
    <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:px-0">
      {columns.map((col) => {
        const list = items.filter((o) => o.status === col);
        const sum = list.reduce((s, o) => s + Number(o.total_cents), 0);
        return (
          <section
            key={col}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(col);
            }}
            onDragLeave={() => setOver(null)}
            onDrop={() => {
              if (drag) move(drag, col);
              setDrag(null);
              setOver(null);
            }}
            className={cn(
              'flex w-72 flex-none snap-start flex-col gap-2 rounded-lg border p-2 transition-colors',
              over === col ? 'border-navy-300 bg-navy-50' : 'border-transparent bg-sunken',
            )}
          >
            <header className="flex items-center justify-between px-1.5 pt-1">
              <div className="flex items-center gap-2">
                <Badge tone={STATUS_TONE[col]}>{STATUS_LABELS[col]}</Badge>
                <span className="font-mono text-xs text-fg-muted">{list.length}</span>
              </div>
              <span className="font-mono text-2xs text-fg-muted">{formatBRL(sum)}</span>
            </header>
            <div className="flex max-h-[70dvh] flex-col gap-2 overflow-y-auto">
              {list.map((o) => {
                const nx = nextStatus(o.status);
                return (
                  <article
                    key={o.id}
                    draggable
                    onDragStart={() => setDrag(o.id)}
                    className={cn(
                      'rounded-md border border-line-subtle bg-card p-3 shadow-xs',
                      drag === o.id && 'opacity-50',
                    )}
                  >
                    <Link
                      href={`${basePath}/${o.id}`}
                      className="flex flex-col gap-1.5 no-underline hover:no-underline"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-semibold text-fg">{o.code}</span>
                        <span className="font-display text-md font-medium text-fg">
                          {formatBRL(o.total_cents)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 truncate text-sm text-fg">
                        {o.channel === 'pdv' ? (
                          <Store size={14} className="flex-none text-fg-muted" />
                        ) : (
                          <User size={14} className="flex-none text-fg-muted" />
                        )}
                        <span className="truncate">{o.customer ?? 'Consumidor'}</span>
                      </div>
                      <div className="flex items-center justify-between type-caption text-fg-muted">
                        <span className="inline-flex items-center gap-1">
                          <Package size={12} /> {o.items_count} pç
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} /> {formatDateTimeBR(o.created_at).slice(0, 5)}
                        </span>
                      </div>
                      {o.seller && <span className="truncate type-caption text-fg-subtle">{o.seller}</span>}
                    </Link>
                    {nx && nx !== 'pago' && (!allowedTargets || allowedTargets.includes(nx)) && (
                      <button
                        type="button"
                        onClick={() => move(o.id, nx)}
                        className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1 rounded-sm border border-line-subtle bg-neutral-25 py-1.5 font-ui text-xs font-semibold text-navy-800 hover:bg-neutral-100"
                      >
                        {STATUS_LABELS[nx]} <ChevronRight size={14} />
                      </button>
                    )}
                  </article>
                );
              })}
              {!list.length && (
                <p className="px-2 py-6 text-center type-caption text-fg-subtle">Nenhum pedido</p>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
