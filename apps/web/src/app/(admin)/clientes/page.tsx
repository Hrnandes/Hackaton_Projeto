import { CustomersWorkspace } from '@/components/customers-workspace';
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
  return <CustomersWorkspace initialCustomers={customers.data} />;
}
