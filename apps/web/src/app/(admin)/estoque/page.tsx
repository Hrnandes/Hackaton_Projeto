import { Card, PageHeader } from '@op/ui';
import { DataTable } from '@/components/data-table';
import { StockMovementForm } from '@/components/forms/stock-movement-form';
import { safeApi } from '@/lib/api';

const fallback = { data: [{ id: '1', product: { name: 'Pao de Queijo' }, warehouse: { name: 'Deposito Central' }, quantity: 260, reservedQuantity: 12, availableQuantity: 248 }] };

export default async function EstoquePage() {
  const stock = await safeApi<typeof fallback>('/stock', fallback);
  const movements = await safeApi<{ data: any[] }>('/stock/movements', { data: [] });
  return (
    <div className="space-y-6">
      <PageHeader title="Estoque" description="Visao por produto e deposito, entradas, saidas, ajustes e historico." />
      <DataTable rows={stock.data} columns={[
        { header: 'Produto', cell: (row: any) => row.product?.name },
        { header: 'Deposito', cell: (row: any) => row.warehouse?.name },
        { header: 'Qtd', cell: (row: any) => row.quantity },
        { header: 'Reservado', cell: (row: any) => row.reservedQuantity },
        { header: 'Disponivel', cell: (row: any) => row.availableQuantity ?? row.quantity - row.reservedQuantity },
      ]} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-xl font-black text-slate-950">Movimentar estoque</h2>
          <StockMovementForm />
        </Card>
        <Card>
          <h2 className="mb-4 text-xl font-black text-slate-950">Historico recente</h2>
          <DataTable rows={movements.data} columns={[
            { header: 'Tipo', cell: (row: any) => row.type },
            { header: 'Produto', cell: (row: any) => row.product?.name },
            { header: 'Qtd', cell: (row: any) => row.quantity },
          ]} />
        </Card>
      </div>
    </div>
  );
}
