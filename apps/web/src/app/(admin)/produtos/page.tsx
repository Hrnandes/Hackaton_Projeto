import { ProductsWorkspace } from '@/components/products-workspace';
import { safeApi } from '@/lib/api';

const fallback = {
  data: [
    {
      id: '1',
      name: 'Pao Frances Congelado 25g',
      sku: 'PAO-FRA-25',
      category: 'Paes',
      salePrice: 9.9,
      minimumStock: 80,
      active: true,
    },
  ],
};

export default async function ProdutosPage() {
  const products = await safeApi<typeof fallback>('/products', fallback);
  return <ProductsWorkspace initialProducts={products.data} />;
}
