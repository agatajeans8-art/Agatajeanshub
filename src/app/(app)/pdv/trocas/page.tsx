import { requireProfile } from '@/lib/auth';
import { ReturnsScreen } from './returns-screen';

export const metadata = { title: 'Trocas e devoluções' };

export default async function ReturnsPage() {
  await requireProfile('pdv');
  return <ReturnsScreen />;
}
