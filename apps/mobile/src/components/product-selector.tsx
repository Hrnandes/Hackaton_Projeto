import { Text, TouchableOpacity, View } from 'react-native';
import { StatusPill } from './visual';

export function ProductSelector({ products, onAdd }: { products: any[]; onAdd: (product: any) => void }) {
  return (
    <View>
      {products.map((product) => (
        <TouchableOpacity key={product.id} className="mb-3 rounded-[28px] border border-ink/10 bg-surface p-5" onPress={() => onAdd(product)}>
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1">
              <Text className="text-lg font-black text-ink">{product.name}</Text>
              <Text className="mt-1 text-slate-500">R$ {Number(product.salePrice ?? 0).toFixed(2)}</Text>
            </View>
            <StatusPill label={`${product.availableQuantity ?? 0} disp.`} tone="green" />
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}
