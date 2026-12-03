import { requireProfile } from '@/lib/auth';
import { LabelsBuilder } from './labels-builder';

export const metadata = { title: 'Etiquetas' };

export default async function LabelsPage({ searchParams }: { searchParams: Promise<{ produto?: string }> }) {
  await requireProfile('products.view');
  const sp = await searchParams;
  return <LabelsBuilder initialProductId={sp.produto} />;
}
