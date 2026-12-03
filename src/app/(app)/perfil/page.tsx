import { Card } from '@/components/ui';
import { requireProfile } from '@/lib/auth';
import { ROLE_LABELS, type Role } from '@/lib/roles';
import { ProfileForm } from './profile-form';

export const metadata = { title: 'Meu perfil' };

export default async function ProfilePage() {
  const p = await requireProfile();
  return (
    <Card title="Meu perfil" subtitle={ROLE_LABELS[p.role as Role]} className="mx-auto w-full max-w-xl">
      <ProfileForm name={p.full_name} phone={p.phone ?? ''} email={p.email ?? ''} />
    </Card>
  );
}
