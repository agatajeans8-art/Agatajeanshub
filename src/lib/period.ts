import {
  type ComparePreset,
  type PeriodPreset,
  type Range,
  COMPARE_LABELS,
  PERIOD_LABELS,
  presetRange,
  rangeLabel,
  rangeLength,
  resolveComparison,
  today,
} from './dates';

export interface PeriodParams {
  periodo?: string;
  de?: string;
  ate?: string;
  comparar?: string;
  cde?: string;
  cate?: string;
  canal?: string;
  vendedora?: string;
  categoria?: string;
  colecao?: string;
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export interface ResolvedPeriod {
  preset: PeriodPreset;
  compare: ComparePreset;
  range: Range;
  cmp: Range;
  label: string;
  cmpLabel: string;
  bucket: 'hour' | 'day' | 'month';
}

/** Lê os parâmetros da URL e resolve período + comparação (fuso SP). */
export function resolvePeriod(sp: PeriodParams, defaultPreset: PeriodPreset = 'mes'): ResolvedPeriod {
  const t = today();
  const preset = (Object.keys(PERIOD_LABELS) as PeriodPreset[]).includes(sp.periodo as PeriodPreset)
    ? (sp.periodo as PeriodPreset)
    : defaultPreset;
  let range: Range;
  if (preset === 'custom' && sp.de && sp.ate && ISO.test(sp.de) && ISO.test(sp.ate)) {
    range = sp.de <= sp.ate ? { from: sp.de, to: sp.ate } : { from: sp.ate, to: sp.de };
  } else {
    range = presetRange(preset === 'custom' ? 'mes' : preset, t);
  }
  const compare = (['anterior', 'ano_anterior', 'custom'] as ComparePreset[]).includes(
    sp.comparar as ComparePreset,
  )
    ? (sp.comparar as ComparePreset)
    : 'anterior';
  const custom =
    sp.cde && sp.cate && ISO.test(sp.cde) && ISO.test(sp.cate) ? { from: sp.cde, to: sp.cate } : undefined;
  const cmp = resolveComparison(
    preset === 'custom' && !(sp.de && sp.ate) ? 'mes' : preset,
    range,
    compare,
    custom,
  );
  const len = rangeLength(range);
  return {
    preset,
    compare,
    range,
    cmp,
    label: preset === 'custom' ? rangeLabel(range) : `${PERIOD_LABELS[preset]} · ${rangeLabel(range)}`,
    cmpLabel: `${COMPARE_LABELS[compare]} · ${rangeLabel(cmp)}`,
    bucket: len === 1 ? 'hour' : len > 92 ? 'month' : 'day',
  };
}
