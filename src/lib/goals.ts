import {
  type BusinessCalendar,
  DEFAULT_CALENDAR,
  addDays,
  businessDaysIn,
  endOfMonth,
  startOfMonth,
} from './dates';

export interface GoalProgress {
  goal_cents: number;
  sold_cents: number;
  pct: number; // 0..100+
  remaining_cents: number;
  business_days_total: number;
  business_days_elapsed: number;
  business_days_left: number;
  /** projeção de fechamento pelo ritmo atual (por dia útil) */
  projection_cents: number;
  projection_pct: number;
  /** quanto precisa vender por dia útil restante para bater */
  daily_needed_cents: number;
  /** meta diária "ideal" (meta / dias úteis do mês) */
  daily_goal_cents: number;
  on_track: boolean;
}

/**
 * Progresso da meta mensal.
 * Dias decorridos incluem hoje (se útil) — o ritmo considera o que foi vendido até agora.
 * Dias restantes NÃO incluem hoje (para a meta diária necessária de amanhã em diante incluímos hoje
 * se ainda for dia útil, já que a loja ainda está vendendo).
 */
export function goalProgress(
  goalCents: number,
  soldCents: number,
  refDate: string,
  cal: BusinessCalendar = DEFAULT_CALENDAR,
): GoalProgress {
  const from = startOfMonth(refDate);
  const to = endOfMonth(refDate);
  const total = businessDaysIn({ from, to }, cal);
  const elapsed = businessDaysIn({ from, to: refDate }, cal);
  const leftAfterToday = businessDaysIn({ from: addDays(refDate, 1), to }, cal);
  const leftInclToday = total - elapsed + (businessDaysIn({ from: refDate, to: refDate }, cal) ? 1 : 0);
  const remaining = Math.max(0, goalCents - soldCents);
  const pace = elapsed > 0 ? soldCents / elapsed : 0;
  const projection = Math.round(soldCents + pace * leftAfterToday);
  return {
    goal_cents: goalCents,
    sold_cents: soldCents,
    pct: goalCents ? (soldCents / goalCents) * 100 : 0,
    remaining_cents: remaining,
    business_days_total: total,
    business_days_elapsed: elapsed,
    business_days_left: leftAfterToday,
    projection_cents: projection,
    projection_pct: goalCents ? (projection / goalCents) * 100 : 0,
    daily_needed_cents: leftInclToday > 0 ? Math.ceil(remaining / leftInclToday) : remaining,
    daily_goal_cents: total ? Math.round(goalCents / total) : 0,
    on_track: projection >= goalCents,
  };
}

/** Divide a meta da loja igualmente entre vendedoras (centavos, sobra vai para a primeira). */
export function splitGoal(totalCents: number, n: number): number[] {
  if (n <= 0) return [];
  const base = Math.floor(totalCents / n);
  const rest = totalCents - base * n;
  return Array.from({ length: n }, (_, i) => base + (i < rest ? 1 : 0));
}

export interface CommissionRule {
  rate_bps: number;
  /** bônus em bps adicional sobre todo o mês se bater a meta */
  goal_bonus_bps: number;
  /** bônus fixo em centavos ao bater a meta */
  goal_bonus_fixed_cents: number;
}

export function monthCommission(rule: CommissionRule, paidGoodsCents: number, goalCents: number) {
  const base = Math.round((paidGoodsCents * rule.rate_bps) / 10000);
  const hit = goalCents > 0 && paidGoodsCents >= goalCents;
  const bonus = hit
    ? Math.round((paidGoodsCents * rule.goal_bonus_bps) / 10000) + rule.goal_bonus_fixed_cents
    : 0;
  return { base_cents: base, bonus_cents: bonus, total_cents: base + bonus, goal_hit: hit };
}
