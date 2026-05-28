import { Text, TouchableOpacity, View } from 'react-native';
import { MobileCard, StatusPill } from './visual';

export function RouteStopCard({ stop, onVisited }: { stop: any; onVisited?: () => void }) {
  return (
    <MobileCard className="mb-4">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-xs font-black uppercase tracking-[2px] text-oven">Parada {stop.sequence}</Text>
          <Text className="mt-1 text-xl font-black text-ink">{stop.customer?.tradeName ?? stop.customer?.companyName}</Text>
        </View>
        <StatusPill label={stop.visited ? 'Visitado' : 'Pendente'} tone={stop.visited ? 'green' : 'amber'} />
      </View>
      <TouchableOpacity className="mt-4 rounded-2xl bg-ink px-4 py-3" onPress={onVisited}>
        <Text className="text-center font-bold text-white">Marcar como visitado</Text>
      </TouchableOpacity>
    </MobileCard>
  );
}
