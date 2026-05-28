import { Text, View } from 'react-native';
import { MobileCard } from './visual';

export function OrderCart({ items }: { items: Array<{ name: string; quantity: number; unitPrice: number; discount?: number }> }) {
  const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice - (item.discount ?? 0), 0);
  return (
    <MobileCard dark>
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-black text-white">Carrinho</Text>
        <Text className="rounded-full bg-white/10 px-3 py-1 text-xs font-black text-dough">{items.length} itens</Text>
      </View>
      {items.length ? (
        items.map((item) => (
          <Text key={item.name} className="mt-2 text-white/80">
            {item.quantity}x {item.name}
          </Text>
        ))
      ) : (
        <Text className="mt-3 text-sm text-white/60">Selecione produtos para montar o pedido.</Text>
      )}
      <Text className="mt-5 text-3xl font-black text-dough">R$ {total.toFixed(2)}</Text>
    </MobileCard>
  );
}
