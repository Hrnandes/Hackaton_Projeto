import { Text, View } from 'react-native';
import { RouteStopCard } from '@/components/route-stop-card';
import { ActionButton, MobileCard, MobileHeader, MobileScreen, StatusPill } from '@/components/visual';

const stops = [
  { id: '1', sequence: 1, visited: false, customer: { tradeName: 'Padaria Centro' } },
  { id: '2', sequence: 2, visited: false, customer: { tradeName: 'Mercado Avenida' } },
];

export default function RotasScreen() {
  return (
    <MobileScreen>
      <MobileHeader
        eyebrow="Roteirizacao"
        title="Rota do dia"
        description="Acompanhe as paradas planejadas, abra navegacao e registre a visita no cliente."
        right={<StatusPill label="Planejada" tone="blue" />}
      />
      <MobileCard dark className="mb-5">
        <Text className="text-xs font-black uppercase tracking-[2px] text-white/60">Resumo da rota</Text>
        <View className="mt-4 flex-row gap-3">
          <View className="flex-1 rounded-2xl bg-white/10 p-4">
            <Text className="text-3xl font-black text-white">2</Text>
            <Text className="mt-1 text-xs text-white/60">paradas</Text>
          </View>
          <View className="flex-1 rounded-2xl bg-surface p-4">
            <Text className="text-3xl font-black text-ink">0%</Text>
            <Text className="mt-1 text-xs text-ink/60">concluida</Text>
          </View>
        </View>
        <ActionButton variant="secondary" className="mt-4 py-4">
          Abrir rota no Google Maps
        </ActionButton>
      </MobileCard>
      {stops.map((stop) => (
        <RouteStopCard key={stop.id} stop={stop} />
      ))}
    </MobileScreen>
  );
}
