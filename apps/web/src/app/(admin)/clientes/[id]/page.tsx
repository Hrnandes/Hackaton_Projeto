import { Button, Card, PageHeader } from '@op/ui';
import { DataTable } from '@/components/data-table';
import { StatusBadge } from '@/components/status-badge';
import { safeApi } from '@/lib/api';

const fallback = {
  data: {
    id: 'mock-customer',
    companyName: 'Padaria Centro Ltda',
    tradeName: 'Padaria Centro',
    responsibleName: 'Marina',
    phone: '555399999999',
    whatsapp: '555398888888',
    email: 'cliente@example.com',
    status: 'ACTIVE',
    latitude: -31.765,
    longitude: -52.337,
    orders: [],
    visits: [],
  },
};

export default async function ClienteDetalhePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await safeApi<typeof fallback>(`/customers/${id}`, fallback);
  const data = customer.data;
  return (
    <div className="space-y-6">
      <PageHeader
        title={data.tradeName ?? data.companyName}
        description={`${data.responsibleName} | ${data.phone ?? 'sem telefone'} | ${data.email ?? 'sem email'}`}
        action={<div className="flex gap-3"><Button>Abrir WhatsApp</Button><Button variant="secondary">Criar pedido</Button></div>}
      />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <p className="text-sm font-semibold text-slate-500">Status</p>
          <div className="mt-3"><StatusBadge status={data.status} /></div>
          <p className="mt-4 text-sm text-slate-500">Localizacao: {data.latitude}, {data.longitude}</p>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="mb-3 text-xl font-black text-slate-950">Historico de compras</h2>
          <DataTable rows={data.orders ?? []} columns={[
            { header: 'Pedido', cell: (row: any) => row.id },
            { header: 'Status', cell: (row: any) => <StatusBadge status={row.status} /> },
            { header: 'Total', cell: (row: any) => row.total },
          ]} />
        </Card>
      </div>
      <Card>
        <h2 className="mb-3 text-xl font-black text-slate-950">Historico de visitas</h2>
        <DataTable rows={data.visits ?? []} columns={[
          { header: 'Data', cell: (row: any) => new Date(row.visitDate).toLocaleDateString('pt-BR') },
          { header: 'Objetivo', cell: (row: any) => row.objective },
          { header: 'Proxima acao', cell: (row: any) => row.nextAction ?? '-' },
        ]} />
      </Card>
    </div>
  );
}
