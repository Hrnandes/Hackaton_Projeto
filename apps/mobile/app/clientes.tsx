import { useQuery } from '@tanstack/react-query';
import { View } from 'react-native';
import { api } from '@/api/client';
import { CustomerCard } from '@/components/customer-card';
import { OfflineBanner } from '@/components/offline-banner';
import { MobileHeader, MobileInput, MobileScreen, SectionTitle, StatusPill } from '@/components/visual';

const fallback = [
  { id: '1', companyName: 'Padaria Centro Ltda', tradeName: 'Padaria Centro', addressCity: 'Pelotas', status: 'ACTIVE', phone: '555399999999', whatsapp: '555398888888' },
];

export default function ClientesScreen() {
  const { data } = useQuery({
    queryKey: ['customers'],
    queryFn: () => api<{ data: any[] }>('/customers'),
    retry: false,
  });
  const customers = data?.data ?? fallback;
  return (
    <MobileScreen>
      <OfflineBanner />
      <MobileHeader
        eyebrow="Carteira"
        title="Clientes"
        description="Busca rapida por nome, cidade, tipo e status da carteira comercial."
        right={<StatusPill label={`${customers.length} clientes`} tone="blue" />}
      />
      <MobileInput className="mb-2" placeholder="Buscar por nome, cidade ou status" />
      <SectionTitle title="Clientes vinculados" />
      {customers.map((customer) => <CustomerCard key={customer.id} customer={customer} />)}
      <View className="h-10" />
    </MobileScreen>
  );
}
