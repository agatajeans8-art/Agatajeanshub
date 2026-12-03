import { requireProfile } from '@/lib/auth';
import { StockLookup } from './stock-lookup';

export const metadata = { title: 'Consultar estoque' };

export default async function SellerStock() {
  await requireProfile('stock.view');
  return (
    <div className="flex flex-col gap-4">
      <h1 className="type-h2">Consultar estoque</h1>
      <StockLookup />
    </div>
  );
}
