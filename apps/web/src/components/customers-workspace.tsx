'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Button, Card, Input, PageHeader, Select } from '@op/ui';
import { CustomerForm, type CustomerFormValues } from '@/components/forms/customer-form';
import { DataTable } from '@/components/data-table';
import { StatusBadge } from '@/components/status-badge';

export type CustomerRow = {
  id: string;
  companyName: string;
  tradeName?: string | null;
  document?: string;
  responsibleName?: string;
  whatsapp?: string;
  addressCity?: string;
  customerType?: string;
  status?: string;
  assignedSeller?: { name?: string | null } | null;
};

export function CustomersWorkspace({ initialCustomers }: { initialCustomers: CustomerRow[] }) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({ search: '', city: '', status: '', type: '' });

  const visibleCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const name = `${customer.tradeName ?? ''} ${customer.companyName}`.toLowerCase();
      const matchesSearch = !filters.search || name.includes(filters.search.toLowerCase());
      const matchesCity =
        !filters.city ||
        (customer.addressCity ?? '').toLowerCase().includes(filters.city.toLowerCase());
      const matchesStatus = !filters.status || customer.status === filters.status;
      const matchesType = !filters.type || customer.customerType === filters.type;
      return matchesSearch && matchesCity && matchesStatus && matchesType;
    });
  }, [customers, filters]);

  function addCustomer(values: CustomerFormValues) {
    setCustomers((current) => [
      {
        id: `local-customer-${Date.now()}`,
        companyName: values.companyName,
        tradeName: values.companyName,
        document: values.document,
        responsibleName: values.responsibleName,
        whatsapp: values.whatsapp,
        addressCity: values.addressCity,
        customerType: values.customerType,
        status: 'ACTIVE',
        assignedSeller: { name: 'Cadastro local' },
      },
      ...current,
    ]);
    setShowForm(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clientes"
        description="Carteira comercial com filtros por cidade, status, vendedor e tipo."
        action={
          <Button
            type="button"
            onClick={() => setShowForm((open) => !open)}
            aria-expanded={showForm}
          >
            Novo cliente
          </Button>
        }
      />
      <Card className="grid gap-3 md:grid-cols-4">
        <Input
          placeholder="Buscar por nome"
          value={filters.search}
          onChange={(event) =>
            setFilters((current) => ({ ...current, search: event.target.value }))
          }
        />
        <Input
          placeholder="Cidade"
          value={filters.city}
          onChange={(event) => setFilters((current) => ({ ...current, city: event.target.value }))}
        />
        <Select
          value={filters.status}
          onChange={(event) =>
            setFilters((current) => ({ ...current, status: event.target.value }))
          }
        >
          <option value="">Status</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
          <option value="LEAD">LEAD</option>
        </Select>
        <Select
          value={filters.type}
          onChange={(event) => setFilters((current) => ({ ...current, type: event.target.value }))}
        >
          <option value="">Tipo</option>
          <option value="PADARIA">PADARIA</option>
          <option value="MERCADO">MERCADO</option>
          <option value="RESTAURANTE">RESTAURANTE</option>
        </Select>
      </Card>
      {showForm ? (
        <Card>
          <h2 className="mb-4 text-xl font-black text-slate-950">Cadastro rapido</h2>
          <CustomerForm onSubmit={addCustomer} />
        </Card>
      ) : null}
      <DataTable
        rows={visibleCustomers}
        columns={[
          {
            header: 'Cliente',
            cell: (row) => (
              <Link className="font-bold text-slate-950" href={`/clientes/${row.id}`}>
                {row.tradeName ?? row.companyName}
              </Link>
            ),
          },
          { header: 'Cidade', cell: (row) => row.addressCity ?? '-' },
          { header: 'Tipo', cell: (row) => row.customerType ?? '-' },
          { header: 'Vendedor', cell: (row) => row.assignedSeller?.name ?? 'Sem vendedor' },
          { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
        ]}
      />
    </div>
  );
}
