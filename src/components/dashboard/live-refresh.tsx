'use client';
import { useOrdersRealtime } from '@/components/orders/kanban';

/** Painel ao vivo: recarrega os números quando entra/muda um pedido. */
export function LiveRefresh() {
  useOrdersRealtime();
  return (
    <span className="inline-flex items-center gap-1.5 type-caption text-fg-muted">
      <span className="size-2 animate-pulse rounded-pill bg-green-500" /> Ao vivo
    </span>
  );
}
