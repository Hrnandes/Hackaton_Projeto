import { Button, Card, PageHeader } from '@op/ui';
import { DataTable } from '@/components/data-table';
import { ProductForm } from '@/components/forms/product-form';
import { StatusBadge } from '@/components/status-badge';
import { safeApi } from '@/lib/api';

const fallback = { data: [{ id: '1', name: 'Pao Frances Congelado 25g', sku: 'PAO-FRA-25', category: 'Paes', salePrice: 9.9, minimumStock: 80, active: true }] };

export default async function ProdutosPage() {
  const products = await safeApi<typeof fallback>('/products', fallback);
  return (
    <div className="space-y-6">
      <PageHeader title="Produtos" description="Catalogo com imagem, preco, categoria e estoque minimo." action={<Button>Novo produto</Button>} />
      <DataTable rows={products.data} columns={[
        { header: 'Produto', cell: (row: any) => <span className="font-bold text-slate-950">{row.name}</span> },
        { header: 'SKU', cell: (row: any) => row.sku },
        { header: 'Categoria', cell: (row: any) => row.category },
        { header: 'Preco', cell: (row: any) => `R$ ${Number(row.salePrice).toFixed(2)}` },
        { header: 'Minimo', cell: (row: any) => row.minimumStock },
        { header: 'Status', cell: (row: any) => <StatusBadge status={row.active ? 'ACTIVE' : 'INACTIVE'} /> },
      ]} />
      <Card>
        <h2 className="mb-4 text-xl font-black text-slate-950">Formulario de produto</h2>
        <ProductForm />
      </Card>
    </div>
  );
}
