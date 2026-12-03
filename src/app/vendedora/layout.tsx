import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { SellerShell } from '@/components/shell/seller-shell';
import { requireProfile } from '@/lib/auth';
import { homeFor, type Role } from '@/lib/roles';
import { signOut } from '@/app/login/actions';

export default async function SellerLayout({ children }: { children: ReactNode }) {
  const profile = await requireProfile();
  if (profile.role !== 'vendedora') redirect(homeFor(profile.role as Role));
  return (
    <SellerShell name={profile.full_name} avatar={profile.avatar_url} signOutAction={signOut}>
      {children}
    </SellerShell>
  );
}
