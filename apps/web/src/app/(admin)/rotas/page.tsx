import { Button, Card, PageHeader } from '@op/ui';
import { DataTable } from '@/components/data-table';
import { StatusBadge } from '@/components/status-badge';
import { safeApi } from '@/lib/api';

const fallback = { data: [{ id: 'route-1', name: 'Rota Pelotas Centro', date: new Date().toISOString(), status: 'PLANNED', seller: { name: 'Vendedor 1' }, stops: [] }] };

export default async function RotasPage() {
  const routes = await safeApi<typeof fallback>('/routes', fallback);
  return (
    <div className="space-y-6">
      <PageHeader title="Rotas" description="Crie rotas por vendedor, ordene paradas e acompanhe o status." action={<Button>Nova rota</Button>} />
      <DataTable rows={routes.data} columns={[
        { header: 'Rota', cell: (row: any) => <span className="font-bold text-slate-950">{row.name}</span> },
        { header: 'Data', cell: (row: any) => new Date(row.date).toLocaleDateString('pt-BR') },
        { header: 'Vendedor', cell: (row: any) => row.seller?.name },
        { header: 'Paradas', cell: (row: any) => row.stops?.length ?? 0 },
        { header: 'Status', cell: (row: any) => <StatusBadge status={row.status} /> },
      ]} />
      <Card>
        <h2 className="text-xl font-black text-slate-950">Visualizacao no mapa</h2>
        <p className="mt-2 text-sm text-slate-500">A rota selecionada pode ser aberta no mapa comercial ou no Google Maps externo.</p>
      </Card>
    </div>
  );
}
