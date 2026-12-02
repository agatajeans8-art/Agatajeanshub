import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth';
import { homeFor, type Role } from '@/lib/roles';

export default async function Home() {
  const p = await getProfile();
  redirect(p ? homeFor(p.role as Role) : '/login');
}
