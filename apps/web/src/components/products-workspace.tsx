'use client';

import { useMemo, useState } from 'react';
import { Button, Card, Input, PageHeader } from '@op/ui';
import { ProductForm, type ProductFormValues } from '@/components/forms/product-form';
import { DataTable } from '@/components/data-table';
import { StatusBadge } from '@/components/status-badge';

export type ProductRow = {
  id: string;
  name: string;
  sku: string;
  category: string;
  salePrice: number | string;
  minimumStock: number;
  active?: boolean;
};

export function ProductsWorkspace({ initialProducts }: { initialProducts: ProductRow[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');

  const visibleProducts = useMemo(() => {
    const needle = search.toLowerCase();
    return products.filter((product) =>
      `${product.name} ${product.sku} ${product.category}`.toLowerCase().includes(needle),
    );
  }, [products, search]);

  function addProduct(values: ProductFormValues) {
    setProducts((current) => [
      {
        id: `local-product-${Date.now()}`,
        name: values.name,
        sku: values.sku,
        category: values.category,
        salePrice: Number(values.salePrice || 0),
        minimumStock: Number(values.minimumStock || 0),
        active: true,
      },
      ...current,
    ]);
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Produtos"
        description="Catalogo com imagem, preco, categoria e estoque minimo."
        action={
          <Button
            type="button"
            onClick={() => setShowForm((open) => !open)}
            aria-expanded={showForm}
          >
            Novo produto
          </Button>
        }
      />
      <Card>
        <Input
          placeholder="Buscar produto, SKU ou categoria"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </Card>
      {showForm ? (
        <Card>
          <h2 className="mb-4 text-xl font-black text-slate-950">Formulario de produto</h2>
          <ProductForm onSubmit={addProduct} />
        </Card>
      ) : null}
      <DataTable
        rows={visibleProducts}
        columns={[
          {
            header: 'Produto',
            cell: (row) => <span className="font-bold text-slate-950">{row.name}</span>,
          },
          { header: 'SKU', cell: (row) => row.sku },
          { header: 'Categoria', cell: (row) => row.category },
          { header: 'Preco', cell: (row) => `R$ ${Number(row.salePrice).toFixed(2)}` },
          { header: 'Minimo', cell: (row) => row.minimumStock },
          {
            header: 'Status',
            cell: (row) => <StatusBadge status={row.active ? 'ACTIVE' : 'INACTIVE'} />,
          },
        ]}
      />
    </div>
  );
}
