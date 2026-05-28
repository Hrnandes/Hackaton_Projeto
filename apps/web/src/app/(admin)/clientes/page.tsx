import Link from 'next/link';
import { Button, Card, Input, PageHeader, Select } from '@op/ui';
import { DataTable } from '@/components/data-table';
import { StatusBadge } from '@/components/status-badge';
import { CustomerForm } from '@/components/forms/customer-form';
import { safeApi } from '@/lib/api';

const fallback = {
  data: [
    {
      id: 'mock-customer',
      companyName: 'Padaria Centro Ltda',
      tradeName: 'Padaria Centro',
      addressCity: 'Pelotas',
      customerType: 'PADARIA',
      status: 'ACTIVE',
      assignedSeller: { name: 'Vendedor 1' },
    },
  ],
};

export default async function ClientesPage() {
  const customers = await safeApi<typeof fallback>('/customers', fallback);
  return (
    <div className="space-y-6">
      <PageHeader
        title="Clientes"
        description="Carteira comercial com filtros por cidade, status, vendedor e tipo."
        action={<Button>Novo cliente</Button>}
      />
      <Card className="grid gap-3 md:grid-cols-4">
        <Input placeholder="Buscar por nome" />
        <Input placeholder="Cidade" />
        <Select>
          <option>Status</option>
          <option>ACTIVE</option>
          <option>INACTIVE</option>
          <option>LEAD</option>
        </Select>
        <Select>
          <option>Tipo</option>
          <option>PADARIA</option>
          <option>MERCADO</option>
          <option>RESTAURANTE</option>
        </Select>
      </Card>
      <DataTable
        rows={customers.data}
        columns={[
          { header: 'Cliente', cell: (row: any) => <Link className="font-bold text-slate-950" href={`/clientes/${row.id}`}>{row.tradeName ?? row.companyName}</Link> },
          { header: 'Cidade', cell: (row: any) => row.addressCity },
          { header: 'Tipo', cell: (row: any) => row.customerType },
          { header: 'Vendedor', cell: (row: any) => row.assignedSeller?.name ?? 'Sem vendedor' },
          { header: 'Status', cell: (row: any) => <StatusBadge status={row.status} /> },
        ]}
      />
      <Card>
        <h2 className="mb-4 text-xl font-black text-slate-950">Cadastro rapido</h2>
        <CustomerForm />
      </Card>
    </div>
  );
}
