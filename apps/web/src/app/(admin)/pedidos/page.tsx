import { Button, Card, PageHeader } from '@op/ui';
import { DataTable } from '@/components/data-table';
import { OrderForm } from '@/components/forms/order-form';
import { StatusBadge } from '@/components/status-badge';
import { safeApi } from '@/lib/api';

const fallback = { data: [{ id: 'pedido-1', customer: { tradeName: 'Mercado Avenida' }, seller: { name: 'Vendedor 1' }, status: 'SENT', paymentStatus: 'PENDING', total: 890 }] };

export default async function PedidosPage() {
  const orders = await safeApi<typeof fallback>('/orders', fallback);
  return (
    <div className="space-y-6">
      <PageHeader title="Pedidos" description="Fluxo de aprovacao, separacao, entrega, cancelamento e impressao/exportacao." action={<Button>Novo pedido</Button>} />
      <DataTable rows={orders.data} columns={[
        { header: 'Pedido', cell: (row: any) => row.id.slice(0, 8) },
        { header: 'Cliente', cell: (row: any) => row.customer?.tradeName ?? row.customer?.companyName },
        { header: 'Vendedor', cell: (row: any) => row.seller?.name },
        { header: 'Status', cell: (row: any) => <StatusBadge status={row.status} /> },
        { header: 'Pagamento', cell: (row: any) => <StatusBadge status={row.paymentStatus} /> },
        { header: 'Total', cell: (row: any) => `R$ ${Number(row.total).toFixed(2)}` },
      ]} />
      <Card>
        <h2 className="mb-4 text-xl font-black text-slate-950">Criar pedido</h2>
        <OrderForm />
      </Card>
    </div>
  );
}
