import { useQuery } from '@tanstack/react-query';
import { Text, View } from 'react-native';
import { api } from '@/api/client';
import { OfflineBanner } from '@/components/offline-banner';
import { MobileCard, MobileHeader, MobileScreen, StatusPill } from '@/components/visual';

const fallback = [{ id: 's1', product: { name: 'Pao de Queijo' }, availableQuantity: 220, productMinimum: 50 }];

export default function EstoqueScreen() {
  const { data } = useQuery({ queryKey: ['stock'], queryFn: () => api<{ data: any[] }>('/stock'), retry: false });
  const rows = data?.data ?? fallback;
  return (
    <MobileScreen>
      <OfflineBanner />
      <MobileHeader
        eyebrow="Consulta rapida"
        title="Estoque disponivel"
        description="Visao somente leitura para apoiar pedidos em campo."
      />
      {rows.map((row: any) => (
        <MobileCard key={row.id} className="mb-4">
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1">
              <Text className="text-lg font-black text-ink">{row.product?.name}</Text>
              <Text className="mt-1 text-sm text-slate-500">Deposito central</Text>
            </View>
            <StatusPill label="Disponivel" tone="green" />
          </View>
          <Text className="mt-5 text-4xl font-black text-ink">{row.availableQuantity ?? row.quantity - row.reservedQuantity}</Text>
          <Text className="mt-1 text-xs font-bold uppercase tracking-[2px] text-oven">unidades para venda</Text>
        </MobileCard>
      ))}
    </MobileScreen>
  );
}
