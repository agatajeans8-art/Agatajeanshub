/** Dinheiro sempre em centavos (inteiro). Nunca float no banco. */

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const brlCompact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });
const intFmt = new Intl.NumberFormat('pt-BR');

/** 123456 → "R$ 1.234,56" (com espaço normal, não NBSP). */
export function formatBRL(cents: number | null | undefined): string {
  const v = Number(cents ?? 0) / 100;
  return brl.format(v).replace(/ /g, ' ');
}

/** 123456 → "1.234,56" (sem prefixo, para KPIs com "R$" menor). */
export function formatBRLValue(cents: number | null | undefined): string {
  return formatBRL(cents).replace(/^-?R\$\s?/, (m) => (m.startsWith('-') ? '-' : ''));
}

/** 24839000 → "248,4 mil". */
export function formatBRLCompact(cents: number | null | undefined): string {
  return brlCompact.format(Number(cents ?? 0) / 100);
}

export function formatInt(n: number | null | undefined): string {
  return intFmt.format(Math.round(Number(n ?? 0)));
}

/** "1.234,56" | "1234,56" | "R$ 1.234,56" | "1234.56" → 123456. Retorna null se inválido. */
export function parseBRL(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) return null;
  if (typeof input === 'number') return Number.isFinite(input) ? Math.round(input * 100) : null;
  let s = input.replace(/R\$|\s| /g, '').trim();
  if (!s) return null;
  const neg = s.startsWith('-');
  s = s.replace(/^-/, '');
  if (s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if ((s.match(/\./g) ?? []).length > 1) {
    s = s.replace(/\./g, '');
  } else if (/^\d{1,3}\.\d{3}$/.test(s)) {
    // "1.234" no padrão BR = mil duzentos e trinta e quatro
    s = s.replace('.', '');
  }
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const [int, dec = ''] = s.split('.');
  const cents = Number(int) * 100 + Number(dec.padEnd(2, '0'));
  return neg ? -cents : cents;
}

/** Percentual de variação (atual vs anterior). null quando anterior = 0. */
export function pctChange(current: number, previous: number): number | null {
  if (!previous) return current ? null : 0;
  return ((current - previous) / Math.abs(previous)) * 100;
}

/** 12.345 → "+12,3%". */
export function formatPct(
  p: number | null | undefined,
  opts: { sign?: boolean; digits?: number } = {},
): string {
  if (p === null || p === undefined || !Number.isFinite(p)) return '—';
  const { sign = true, digits = 1 } = opts;
  const s = Math.abs(p).toLocaleString('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  const prefix = p > 0 && sign ? '+' : p < 0 ? '-' : '';
  return `${prefix}${s}%`;
}

/** Aplica desconto percentual (em basis points: 500 = 5%) arredondando para centavo. */
export function applyDiscountBps(cents: number, bps: number): number {
  return Math.round((cents * (10000 - bps)) / 10000);
}

/** Percentual (em bps) de um valor sobre outro. */
export function bpsOf(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 10000);
}
