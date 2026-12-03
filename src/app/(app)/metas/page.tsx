import { requireProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { loadCalendar } from '@/lib/dashboard';
import { addMonths, endOfMonth, startOfMonth, today } from '@/lib/dates';
import { goalProgress, monthCommission } from '@/lib/goals';
import { GoalsEditor } from './goals-editor';

export const metadata = { title: 'Metas e comissões' };

export default async function GoalsPage({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const profile = await requireProfile('goals.edit');
  const sp = await searchParams;
  const t = today();
  const month = sp.mes && /^\d{4}-\d{2}$/.test(sp.mes) ? `${sp.mes}-01` : startOfMonth(t);
  const end = endOfMonth(month);
  const refDate = t >= month && t <= end ? t : t > end ? end : month;
  const supabase = await createClient();
  // uma única rodada em paralelo (calendário vem do cache da loja; vendido do mês dos agregados)
  const [
    cal,
    { data: sellers },
    { data: goals },
    { data: rules },
    { data: holidays },
    { data: ranking },
    { data: monthRows },
  ] = await Promise.all([
    loadCalendar(profile.store_id),
    supabase
      .from('profiles')
      .select('id, full_name, commission_rate_bps')
      .eq('role', 'vendedora')
      .eq('active', true)
      .order('full_name'),
    supabase.from('goals').select('seller_id, amount_cents').eq('month', month),
    supabase.from('commission_rules').select('seller_id, rate_bps, goal_bonus_bps, goal_bonus_fixed_cents'),
    supabase.from('holidays').select('id, day, name').order('day'),
    supabase.rpc('seller_ranking', { p_store: profile.store_id, p_from: month, p_to: end }),
    supabase
      .from('sales_daily')
      .select('revenue_cents')
      .eq('store_id', profile.store_id)
      .gte('day', month)
      .lte('day', end),
  ]);
  const storeGoal = Number(goals?.find((g) => !g.seller_id)?.amount_cents ?? 0);
  const storeSold = (monthRows ?? []).reduce((s, r) => s + Number(r.revenue_cents), 0);
  const rows = (sellers ?? []).map((s) => {
    const goal = Number(goals?.find((g) => g.seller_id === s.id)?.amount_cents ?? 0);
    const sold = Number(ranking?.find((r) => r.seller_id === s.id)?.revenue_cents ?? 0);
    const rule = rules?.find((r) => r.seller_id === s.id) ?? {
      rate_bps: s.commission_rate_bps,
      goal_bonus_bps: 0,
      goal_bonus_fixed_cents: 0,
    };
    return {
      id: s.id,
      name: s.full_name,
      goal,
      sold,
      progress: goalProgress(goal, sold, refDate, cal),
      rule: {
        rate_bps: rule.rate_bps,
        goal_bonus_bps: rule.goal_bonus_bps,
        goal_bonus_fixed_cents: Number(rule.goal_bonus_fixed_cents),
      },
      commission: monthCommission(
        {
          rate_bps: rule.rate_bps,
          goal_bonus_bps: rule.goal_bonus_bps,
          goal_bonus_fixed_cents: Number(rule.goal_bonus_fixed_cents),
        },
        sold,
        goal,
      ),
    };
  });
  return (
    <GoalsEditor
      month={month}
      prevMonth={addMonths(month, -1).slice(0, 7)}
      nextMonth={addMonths(month, 1).slice(0, 7)}
      store={{ goal: storeGoal, sold: storeSold, progress: goalProgress(storeGoal, storeSold, refDate, cal) }}
      sellers={rows}
      weekdays={cal.workingWeekdays}
      holidays={holidays ?? []}
    />
  );
}
