import { applyDiscountBps } from './money';

export type OrderStatus =
  | 'rascunho'
  | 'aguardando_pagamento'
  | 'pago'
  | 'em_separacao'
  | 'conferido'
  | 'embalado'
  | 'enviado'
  | 'entregue'
  | 'cancelado';

export type Channel = 'pdv' | 'whatsapp';

export const ORDER_FLOW: OrderStatus[] = [
  'rascunho',
  'aguardando_pagamento',
  'pago',
  'em_separacao',
  'conferido',
  'embalado',
  'enviado',
  'entregue',
];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  rascunho: 'Rascunho',
  aguardando_pagamento: 'Aguardando pagamento',
  pago: 'Pago',
  em_separacao: 'Em separação',
  conferido: 'Conferido',
  embalado: 'Embalado',
  enviado: 'Enviado',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
};

export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'brand';
export const STATUS_TONE: Record<OrderStatus, Tone> = {
  rascunho: 'neutral',
  aguardando_pagamento: 'warning',
  pago: 'success',
  em_separacao: 'info',
  conferido: 'info',
  embalado: 'brand',
  enviado: 'brand',
  entregue: 'success',
  cancelado: 'danger',
};

/** Status em que o estoque está reservado (ainda não baixado). */
export const RESERVING_STATUSES: OrderStatus[] = ['rascunho', 'aguardando_pagamento'];
/** Status que contam como venda (pagos ou adiante). */
export const PAID_STATUSES: OrderStatus[] = [
  'pago',
  'em_separacao',
  'conferido',
  'embalado',
  'enviado',
  'entregue',
];

export function isPaid(s: OrderStatus): boolean {
  return PAID_STATUSES.includes(s);
}

/** Transições permitidas (fluxo do kanban). Cancelar só antes do envio. */
export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return false;
  if (from === 'cancelado' || from === 'entregue') return false;
  if (to === 'cancelado') return !['enviado', 'entregue'].includes(from);
  const i = ORDER_FLOW.indexOf(from);
  const j = ORDER_FLOW.indexOf(to);
  if (i < 0 || j < 0) return false;
  // avança um passo; permite voltar um passo antes do pagamento ou na expedição
  if (j === i + 1) return true;
  if (j === i - 1 && !(from === 'pago' && to === 'aguardando_pagamento')) return i >= 3 || i === 1;
  return false;
}

export function nextStatus(s: OrderStatus): OrderStatus | null {
  const i = ORDER_FLOW.indexOf(s);
  return i >= 0 && i < ORDER_FLOW.length - 1 ? ORDER_FLOW[i + 1]! : null;
}

// ---------------- precificação de atacado ----------------
export interface PriceTier {
  min_qty: number;
  price_cents: number;
}

export interface PricingProduct {
  wholesale_price_cents: number;
  /** desconto da grade fechada em bps (500 = 5%) */
  closed_grid_discount_bps: number;
  /** tamanhos da grade da REF (para saber o que é grade fechada) */
  grid_sizes: string[];
  tiers?: PriceTier[];
}

export interface CartLine {
  product_id: string;
  variant_id: string;
  color: string;
  size: string;
  qty: number;
}

/** Quantas grades fechadas (uma peça de cada tamanho) existem por cor. */
export function closedGridsByColor(lines: CartLine[], gridSizes: string[]): Map<string, number> {
  const byColor = new Map<string, Map<string, number>>();
  for (const l of lines) {
    const m = byColor.get(l.color) ?? new Map<string, number>();
    m.set(l.size, (m.get(l.size) ?? 0) + l.qty);
    byColor.set(l.color, m);
  }
  const out = new Map<string, number>();
  for (const [color, sizes] of byColor) {
    const n = gridSizes.length ? Math.min(...gridSizes.map((s) => sizes.get(s) ?? 0)) : 0;
    out.set(color, n);
  }
  return out;
}

/** Preço unitário base por faixa de quantidade (quantidade total da REF). */
export function tierPrice(p: PricingProduct, totalQtyOfRef: number): number {
  const tiers = [...(p.tiers ?? [])].sort((a, b) => b.min_qty - a.min_qty);
  const t = tiers.find((x) => totalQtyOfRef >= x.min_qty);
  return t ? t.price_cents : p.wholesale_price_cents;
}

export interface PricedLine extends CartLine {
  unit_price_cents: number;
  closed_grid_qty: number;
  total_cents: number;
}

/**
 * Precifica as linhas de UMA referência: aplica faixa de quantidade e, para as peças que
 * formam grade fechada (por cor), o desconto da grade fechada.
 */
export function priceRefLines(p: PricingProduct, lines: CartLine[]): PricedLine[] {
  const totalQty = lines.reduce((s, l) => s + l.qty, 0);
  const base = tierPrice(p, totalQty);
  const closed = closedGridsByColor(lines, p.grid_sizes);
  const gridPrice = applyDiscountBps(base, p.closed_grid_discount_bps);
  return lines.map((l) => {
    const isGridSize = p.grid_sizes.includes(l.size);
    const cg = isGridSize ? Math.min(l.qty, closed.get(l.color) ?? 0) : 0;
    const total = cg * gridPrice + (l.qty - cg) * base;
    return {
      ...l,
      unit_price_cents: l.qty ? Math.round(total / l.qty) : base,
      closed_grid_qty: cg,
      total_cents: total,
    };
  });
}

export interface MinimumOrderRule {
  min_pieces: number;
  min_value_cents: number;
  /** 'any' = basta atingir um dos dois; 'all' = precisa dos dois */
  mode: 'any' | 'all';
}

export function checkMinimumOrder(
  rule: MinimumOrderRule,
  pieces: number,
  valueCents: number,
): { ok: boolean; missingPieces: number; missingValueCents: number } {
  const missingPieces = Math.max(0, rule.min_pieces - pieces);
  const missingValueCents = Math.max(0, rule.min_value_cents - valueCents);
  const piecesOk = rule.min_pieces <= 0 || missingPieces === 0;
  const valueOk = rule.min_value_cents <= 0 || missingValueCents === 0;
  const hasPieceRule = rule.min_pieces > 0;
  const hasValueRule = rule.min_value_cents > 0;
  let ok: boolean;
  if (!hasPieceRule && !hasValueRule) ok = true;
  else if (rule.mode === 'all') ok = piecesOk && valueOk;
  else ok = (hasPieceRule && piecesOk) || (hasValueRule && valueOk);
  return { ok, missingPieces, missingValueCents };
}

export interface OrderTotals {
  subtotal_cents: number;
  discount_cents: number;
  shipping_cents: number;
  total_cents: number;
  items_count: number;
}

export function orderTotals(
  lines: { qty: number; total_cents: number }[],
  discountCents: number,
  shippingCents: number,
): OrderTotals {
  const subtotal = lines.reduce((s, l) => s + l.total_cents, 0);
  const discount = Math.min(Math.max(0, discountCents), subtotal);
  return {
    subtotal_cents: subtotal,
    discount_cents: discount,
    shipping_cents: Math.max(0, shippingCents),
    total_cents: subtotal - discount + Math.max(0, shippingCents),
    items_count: lines.reduce((s, l) => s + l.qty, 0),
  };
}

/** Comissão em centavos sobre o valor de mercadoria (sem frete). */
export function commissionCents(goodsCents: number, rateBps: number): number {
  return Math.round((goodsCents * rateBps) / 10000);
}

// ---------------- conferência por bipagem ----------------
export interface PickLine {
  variant_id: string;
  ean: string;
  sku: string;
  qty: number;
  picked: number;
}

export type ScanResult =
  | { kind: 'ok'; line: PickLine }
  | { kind: 'excess'; line: PickLine }
  | { kind: 'not_in_order'; code: string };

export function applyScan(lines: PickLine[], code: string): { lines: PickLine[]; result: ScanResult } {
  const idx = lines.findIndex((l) => l.ean === code || l.sku === code);
  if (idx < 0) return { lines, result: { kind: 'not_in_order', code } };
  const line = lines[idx]!;
  if (line.picked >= line.qty) return { lines, result: { kind: 'excess', line } };
  const updated = { ...line, picked: line.picked + 1 };
  const next = lines.slice();
  next[idx] = updated;
  return { lines: next, result: { kind: 'ok', line: updated } };
}

export function pickingComplete(lines: PickLine[]): boolean {
  return lines.every((l) => l.picked === l.qty);
}
