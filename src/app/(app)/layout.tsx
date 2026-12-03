import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/shell/app-shell';
import { requireProfile } from '@/lib/auth';
import { signOut } from '@/app/login/actions';
import { shellSummary } from '@/lib/store-cache';
import { formatBRLCompact } from '@/lib/money';
import { monthLabel, today } from '@/lib/dates';
import { can, type Role } from '@/lib/roles';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const profile = await requireProfile();
  const role = profile.role as Role;
  if (role === 'vendedora') redirect('/vendedora');
  let goal = null;
  const badges: Record<string, number> = {};
  if (can(role, 'dashboard') || can(role, 'orders.fulfill')) {
    // resumo em cache de 30 s por loja (meta do mês + contadores), sem recalcular a cada navegação
    const s = await shellSummary(profile.store_id).catch(() => null);
    if (s) {
      if (can(role, 'dashboard') && s.goalCents > 0) {
        goal = {
          label: `Meta de ${monthLabel(today(), true)}`,
          soldLabel: `R$ ${formatBRLCompact(s.soldCents)}`,
          goalLabel: formatBRLCompact(s.goalCents),
          pct: (s.soldCents / s.goalCents) * 100,
        };
      }
      if (s.paidWaiting) badges['/pedidos'] = s.paidWaiting;
      if (can(role, 'dashboard') && s.stockCritical) badges['/estoque'] = s.stockCritical;
    }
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
