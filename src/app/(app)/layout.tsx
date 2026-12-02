import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/shell/app-shell';
import { requireProfile } from '@/lib/auth';
import { signOut } from '@/app/login/actions';
import { createClient } from '@/lib/supabase/server';
import { formatBRLCompact } from '@/lib/money';
import { monthLabel, startOfMonth, today } from '@/lib/dates';
import { can, type Role } from '@/lib/roles';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const profile = await requireProfile();
  const role = profile.role as Role;
  if (role === 'vendedora') redirect('/vendedora');
  const supabase = await createClient();
  const t = today();
  let goal = null;
  const badges: Record<string, number> = {};
  if (can(role, 'dashboard')) {
    const [{ data: g }, { data: k }, { data: att }] = await Promise.all([
      supabase
        .from('goals')
        .select('amount_cents')
        .eq('store_id', profile.store_id)
        .is('seller_id', null)
        .eq('month', startOfMonth(t))
        .maybeSingle(),
      supabase.rpc('kpi_period', { p_store: profile.store_id, p_from: startOfMonth(t), p_to: t }),
      supabase.rpc('attention_today', { p_store: profile.store_id }),
    ]);
    const sold = Number((k as { revenue_cents?: number } | null)?.revenue_cents ?? 0);
    const target = Number(g?.amount_cents ?? 0);
    if (target > 0) {
      goal = {
        label: `Meta de ${monthLabel(t, true)}`,
        soldLabel: `R$ ${formatBRLCompact(sold)}`,
        goalLabel: formatBRLCompact(target),
        pct: (sold / target) * 100,
      };
    }
    const a = (att ?? {}) as Record<string, number>;
    if (a.paid_waiting) badges['/pedidos'] = a.paid_waiting;
    if (a.stock_critical) badges['/estoque'] = a.stock_critical;
  } else if (can(role, 'orders.fulfill')) {
    const { count } = await supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pago');
    if (count) badges['/pedidos'] = count;
  }
  return (
    <AppShell
      user={{ name: profile.full_name, role, avatar: profile.avatar_url }}
      goal={goal}
      badges={badges}
      signOutAction={signOut}
    >
      {children}
    </AppShell>
  );
}
