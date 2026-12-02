/**
 * Datas sempre no fuso America/Sao_Paulo. Trabalhamos com "datas locais" no formato
 * ISO 'YYYY-MM-DD' (inclusivas) e deixamos o banco converter com
 * (created_at at time zone 'America/Sao_Paulo')::date.
 */
export const TZ = 'America/Sao_Paulo';

export type ISODate = string; // 'YYYY-MM-DD'
export interface Range {
  from: ISODate;
  to: ISODate;
}

const partsFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Data local (SP) de um instante. */
export function toLocalDate(d: Date | string | number = new Date()): ISODate {
  const date = d instanceof Date ? d : new Date(d);
  const p = Object.fromEntries(partsFmt.formatToParts(date).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

/** Hora local (0–23) em SP. */
export function toLocalHour(d: Date | string | number): number {
  const date = d instanceof Date ? d : new Date(d);
  const p = Object.fromEntries(partsFmt.formatToParts(date).map((x) => [x.type, x.value]));
  return Number(p.hour);
}

export function today(now: Date = new Date()): ISODate {
  return toLocalDate(now);
}

// ---- aritmética de datas puras (sem fuso: trata ISODate como dia civil) ----
function parse(d: ISODate): { y: number; m: number; day: number } {
  const [y, m, day] = d.split('-').map(Number) as [number, number, number];
  return { y, m, day };
}
function fromUTC(dt: Date): ISODate {
  return dt.toISOString().slice(0, 10);
}
function utc(d: ISODate): Date {
  const { y, m, day } = parse(d);
  return new Date(Date.UTC(y, m - 1, day));
}
export function addDays(d: ISODate, n: number): ISODate {
  const dt = utc(d);
  dt.setUTCDate(dt.getUTCDate() + n);
  return fromUTC(dt);
}
export function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}
/** Soma meses mantendo o dia, limitado ao último dia do mês destino. */
export function addMonths(d: ISODate, n: number): ISODate {
  const { y, m, day } = parse(d);
  const total = y * 12 + (m - 1) + n;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  const nd = Math.min(day, daysInMonth(ny, nm));
  return `${ny}-${String(nm).padStart(2, '0')}-${String(nd).padStart(2, '0')}`;
}
export function addYears(d: ISODate, n: number): ISODate {
  return addMonths(d, n * 12);
}
/** Diferença em dias (b - a). */
export function diffDays(a: ISODate, b: ISODate): number {
  return Math.round((utc(b).getTime() - utc(a).getTime()) / 86_400_000);
}
/** 0 = domingo … 6 = sábado. */
export function weekday(d: ISODate): number {
  return utc(d).getUTCDay();
}
export function startOfWeek(d: ISODate): ISODate {
  // semana comercial começa na segunda-feira
  const wd = weekday(d);
  return addDays(d, wd === 0 ? -6 : 1 - wd);
}
export function startOfMonth(d: ISODate): ISODate {
  return d.slice(0, 8) + '01';
}
export function endOfMonth(d: ISODate): ISODate {
  const { y, m } = parse(d);
  return `${d.slice(0, 8)}${String(daysInMonth(y, m)).padStart(2, '0')}`;
}
export function startOfYear(d: ISODate): ISODate {
  return d.slice(0, 4) + '-01-01';
}
export function rangeLength(r: Range): number {
  return diffDays(r.from, r.to) + 1;
}
export function eachDay(r: Range): ISODate[] {
  const out: ISODate[] = [];
  for (let d = r.from; d <= r.to; d = addDays(d, 1)) out.push(d);
  return out;
}

// ---- presets de comparação ----
export type PeriodPreset =
  | 'hoje'
  | 'ontem'
  | 'semana'
  | 'semana_passada'
  | 'mes'
  | 'mes_passado'
  | 'ano'
  | 'ano_passado'
  | 'custom';

export type ComparePreset = 'anterior' | 'ano_anterior' | 'custom';

export const PERIOD_LABELS: Record<PeriodPreset, string> = {
  hoje: 'Hoje',
  ontem: 'Ontem',
  semana: 'Esta semana',
  semana_passada: 'Semana passada',
  mes: 'Este mês',
  mes_passado: 'Mês passado',
  ano: 'Este ano',
  ano_passado: 'Ano passado',
  custom: 'Personalizado',
};

export const COMPARE_LABELS: Record<ComparePreset, string> = {
  anterior: 'Período anterior',
  ano_anterior: 'Mesmo período do ano anterior',
  custom: 'Personalizado',
};

export function presetRange(preset: Exclude<PeriodPreset, 'custom'>, ref: ISODate = today()): Range {
  switch (preset) {
    case 'hoje':
      return { from: ref, to: ref };
    case 'ontem': {
      const y = addDays(ref, -1);
      return { from: y, to: y };
    }
    case 'semana':
      return { from: startOfWeek(ref), to: ref };
    case 'semana_passada': {
      const s = addDays(startOfWeek(ref), -7);
      return { from: s, to: addDays(s, 6) };
    }
    case 'mes':
      return { from: startOfMonth(ref), to: ref };
    case 'mes_passado': {
      const s = addMonths(startOfMonth(ref), -1);
      return { from: s, to: endOfMonth(s) };
    }
    case 'ano':
      return { from: startOfYear(ref), to: ref };
    case 'ano_passado': {
      const y = Number(ref.slice(0, 4)) - 1;
      return { from: `${y}-01-01`, to: `${y}-12-31` };
    }
  }
}

/**
 * Período de comparação "anterior" justo:
 * - hoje → ontem
 * - esta semana (seg..hoje) → semana passada (seg..mesmo dia da semana)
 * - este mês (1..hoje) → mês passado (1..mesmo dia, limitado ao fim do mês)
 * - este ano (1/jan..hoje) → ano passado (1/jan..mesmo dia)
 * - período fechado (semana/mês/ano passado) → o anterior inteiro
 * - personalizado → mesmo número de dias imediatamente antes
 */
export function previousRange(preset: PeriodPreset, r: Range): Range {
  switch (preset) {
    case 'hoje':
    case 'ontem':
      return { from: addDays(r.from, -1), to: addDays(r.to, -1) };
    case 'semana':
      return { from: addDays(r.from, -7), to: addDays(r.to, -7) };
    case 'semana_passada':
      return { from: addDays(r.from, -7), to: addDays(r.to, -7) };
    case 'mes':
      return { from: addMonths(r.from, -1), to: addMonths(r.to, -1) };
    case 'mes_passado': {
      const s = addMonths(r.from, -1);
      return { from: s, to: endOfMonth(s) };
    }
    case 'ano':
    case 'ano_passado':
      return { from: addYears(r.from, -1), to: addYears(r.to, -1) };
    case 'custom': {
      const len = rangeLength(r);
      return { from: addDays(r.from, -len), to: addDays(r.from, -1) };
    }
  }
}

export function sameRangeLastYear(r: Range): Range {
  return { from: addYears(r.from, -1), to: addYears(r.to, -1) };
}

export function resolveComparison(
  preset: PeriodPreset,
  range: Range,
  compare: ComparePreset,
  customCompare?: Range,
): Range {
  if (compare === 'custom' && customCompare) return customCompare;
  if (compare === 'ano_anterior') return sameRangeLastYear(range);
  return previousRange(preset, range);
}

// ---- dias úteis ----
export interface BusinessCalendar {
  /** dias da semana em funcionamento (0=dom..6=sáb). Padrão seg–sáb. */
  workingWeekdays: number[];
  /** feriados 'YYYY-MM-DD' */
  holidays: ISODate[];
}
export const DEFAULT_CALENDAR: BusinessCalendar = { workingWeekdays: [1, 2, 3, 4, 5, 6], holidays: [] };

export function isBusinessDay(d: ISODate, cal: BusinessCalendar = DEFAULT_CALENDAR): boolean {
  return cal.workingWeekdays.includes(weekday(d)) && !cal.holidays.includes(d);
}
export function businessDaysIn(r: Range, cal: BusinessCalendar = DEFAULT_CALENDAR): number {
  if (r.to < r.from) return 0;
  return eachDay(r).filter((d) => isBusinessDay(d, cal)).length;
}

// ---- formatação ----
export function formatDateBR(d: ISODate | Date | string | null | undefined): string {
  if (!d) return '—';
  const iso = typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : toLocalDate(d);
  const [y, m, day] = iso.split('-');
  return `${day}/${m}/${y}`;
}
export function formatDateTimeBR(d: Date | string | null | undefined): string {
  if (!d) return '—';
  const date = d instanceof Date ? d : new Date(d);
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: TZ,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
export function formatTimeBR(d: Date | string): string {
  const date = d instanceof Date ? d : new Date(d);
  return new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(date);
}
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MONTHS_LONG = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];
export function shortDayLabel(d: ISODate): string {
  const [, m, day] = d.split('-');
  return `${day}/${m}`;
}
export function monthLabel(d: ISODate, long = false): string {
  const m = Number(d.slice(5, 7)) - 1;
  return (long ? MONTHS_LONG : MONTHS)[m] ?? '';
}
export function rangeLabel(r: Range): string {
  if (r.from === r.to) return formatDateBR(r.from);
  return `${formatDateBR(r.from)} a ${formatDateBR(r.to)}`;
}
/** Converte data local SP (início do dia) para instante UTC ISO. */
export function localDayStartUTC(d: ISODate): string {
  // SP não tem horário de verão desde 2019; offset fixo -03:00
  return new Date(`${d}T00:00:00-03:00`).toISOString();
}
export function localDayEndExclusiveUTC(d: ISODate): string {
  return localDayStartUTC(addDays(d, 1));
}
