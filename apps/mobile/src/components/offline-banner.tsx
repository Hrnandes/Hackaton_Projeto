import { useNetInfo } from '@react-native-community/netinfo';
import { Text, View } from 'react-native';

export function OfflineBanner() {
  const netInfo = useNetInfo();
  if (netInfo.isConnected !== false) return null;
  return (
    <View className="mb-4 rounded-[24px] border border-oven/30 bg-surface px-4 py-3">
      <Text className="text-sm font-black text-ink">Modo offline ativo</Text>
      <Text className="mt-1 text-xs font-semibold text-oven">Clientes, pedidos e visitas serao salvos para sincronizar depois.</Text>
    </View>
  );
}
