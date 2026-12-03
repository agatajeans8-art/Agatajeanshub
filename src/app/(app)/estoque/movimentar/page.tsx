import { requireProfile } from '@/lib/auth';
import { can, type Role } from '@/lib/roles';
import { MovementForm } from './movement-form';

export const metadata = { title: 'Movimentar estoque' };

export default async function MovementPage() {
  const profile = await requireProfile('stock.move');
  return (
    <MovementForm
      canAdjust={can(profile.role as Role, 'stock.approve')}
      canCost={can(profile.role as Role, 'products.cost')}
    />
  );
}
