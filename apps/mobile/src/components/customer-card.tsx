import { Linking, Text, TouchableOpacity, View } from 'react-native';
import { MobileCard, StatusPill, statusTone } from './visual';

export function CustomerCard({ customer }: { customer: any }) {
  return (
    <MobileCard className="mb-4">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-xl font-black text-ink">{customer.tradeName ?? customer.companyName}</Text>
          <Text className="mt-1 text-sm text-slate-500">{customer.companyName}</Text>
        </View>
        <StatusPill label={customer.status ?? 'ACTIVE'} tone={statusTone(customer.status)} />
      </View>
      <View className="mt-4 rounded-2xl bg-surface px-4 py-3">
        <Text className="text-xs font-black uppercase tracking-[2px] text-oven">Cidade</Text>
        <Text className="mt-1 font-bold text-ink">{customer.addressCity ?? 'Sem cidade'}</Text>
      </View>
      <View className="mt-4 flex-row gap-3">
        <TouchableOpacity className="flex-1 rounded-2xl bg-ink px-4 py-3" onPress={() => customer.phone && Linking.openURL(`tel:${customer.phone}`)}>
          <Text className="text-center font-black text-white">Ligar</Text>
        </TouchableOpacity>
        <TouchableOpacity className="flex-1 rounded-2xl bg-oven px-4 py-3" onPress={() => customer.whatsapp && Linking.openURL(`https://wa.me/${customer.whatsapp}`)}>
          <Text className="text-center font-black text-white">WhatsApp</Text>
        </TouchableOpacity>
      </View>
    </MobileCard>
  );
}
