import { requireProfile } from '@/lib/auth';
import { can, type Role } from '@/lib/roles';
import { ProductForm } from '../product-form';
import { loadProductFormData } from '../form-data';

export const metadata = { title: 'Novo produto' };

export default async function NewProductPage() {
  const profile = await requireProfile('products.edit');
  const canCost = can(profile.role as Role, 'products.cost');
  const data = await loadProductFormData(profile.store_id, canCost);
  return <ProductForm {...data} canSeeCost={canCost} />;
}
