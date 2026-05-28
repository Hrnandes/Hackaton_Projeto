import { Text, View } from 'react-native';
import { MapPinSheet } from './map-pin-sheet';
import { ActionButton, MobileCard, MobileHeader, MobileScreen, StatusPill } from './visual';

const pins = [
  { id: '1', title: 'Padaria Centro', type: 'Cliente', latitude: -31.765, longitude: -52.337 },
  { id: '2', title: 'Lead Avenida', type: 'Lead', latitude: -31.745, longitude: -52.317 },
];

export function SellerMap() {
  return (
    <MobileScreen>
      <MobileHeader
        eyebrow="Mapa comercial"
        title="Mapa"
        description="No Android/iOS esta tela usa Google Maps nativo. No navegador, este painel simula os pins para desenvolvimento."
      />
      <MobileCard dark>
        <Text className="text-xs font-black uppercase tracking-[2px] text-white/60">Area comercial</Text>
        <View className="mt-4 h-64 overflow-hidden rounded-[28px] bg-ink">
          <View className="absolute left-8 top-8 h-20 w-20 rounded-full bg-dough/40" />
          <View className="absolute bottom-6 right-8 h-28 w-28 rounded-full bg-oven/20" />
          <View className="absolute left-1/2 top-1/2 h-32 w-32 -translate-x-16 -translate-y-16 rounded-full bg-dough/20" />
          {pins.map((pin, index) => (
            <View
              key={pin.id}
              className="absolute rounded-full border-4 border-white bg-dough"
              style={{ left: `${28 + index * 34}%`, top: `${36 + index * 18}%`, height: 22, width: 22 }}
            />
          ))}
          <Text className="absolute bottom-5 left-5 text-sm font-bold text-white/70">Preview web dos pontos comerciais</Text>
        </View>
        <ActionButton variant="secondary" className="mt-4 py-4">
          Abrir no Google Maps
        </ActionButton>
      </MobileCard>
      <MobileCard className="mt-5">
        <Text className="text-xl font-black text-ink">Pins comerciais</Text>
        {pins.map((pin) => (
          <View key={pin.id} className="mt-4 rounded-3xl bg-surface p-4">
            <View className="flex-row items-start justify-between gap-3">
              <View className="flex-1">
                <Text className="font-black text-ink">{pin.title}</Text>
                <Text className="mt-1 text-sm text-slate-500">
                  {pin.latitude}, {pin.longitude}
                </Text>
              </View>
              <StatusPill label={pin.type} tone={pin.type === 'Lead' ? 'amber' : 'green'} />
            </View>
          </View>
        ))}
      </MobileCard>
      <View className="mt-5 overflow-hidden rounded-[32px]">
        <MapPinSheet />
      </View>
    </MobileScreen>
  );
}
