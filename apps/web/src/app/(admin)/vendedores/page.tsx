import { Card, PageHeader } from '@op/ui';
import { DataTable } from '@/components/data-table';
import { safeApi } from '@/lib/api';

const fallback = { data: [{ id: 'seller-1', name: 'Vendedor 1', email: 'vendedor1@op.local', region: 'Pelotas', sellerProfile: { commissionRate: 2.5, active: true } }] };

export default async function VendedoresPage() {
  const sellers = await safeApi<typeof fallback>('/users?role=VENDEDOR', fallback);
  return (
    <div className="space-y-6">
      <PageHeader title="Vendedores" description="Regiao, comissao, vendas, clientes vinculados, visitas e mapa da carteira." />
      <DataTable rows={sellers.data} columns={[
        { header: 'Nome', cell: (row: any) => <span className="font-bold text-slate-950">{row.name}</span> },
        { header: 'Email', cell: (row: any) => row.email },
        { header: 'Regiao', cell: (row: any) => row.region },
        { header: 'Comissao', cell: (row: any) => `${row.sellerProfile?.commissionRate ?? 0}%` },
      ]} />
      <Card>
        <h2 className="text-xl font-black text-slate-950">Mapa do vendedor</h2>
        <p className="mt-2 text-sm text-slate-500">Use a pagina Mapa Comercial filtrando pelo vendedor selecionado.</p>
      </Card>
    </div>
  );
}
