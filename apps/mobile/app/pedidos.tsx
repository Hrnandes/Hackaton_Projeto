import { useState } from 'react';
import { Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import { OfflineBanner } from '@/components/offline-banner';
import { OrderCart } from '@/components/order-cart';
import { ProductSelector } from '@/components/product-selector';
import { enqueueSync } from '@/offline/db';
import { localId } from '@/utils/local-id';
import { ActionButton, MobileHeader, MobileInput, MobileScreen, SectionTitle, StatusPill } from '@/components/visual';

const fallbackProducts = [
  { id: 'p1', name: 'Pao Frances Congelado 25g', salePrice: 9.9, availableQuantity: 120 },
  { id: 'p2', name: 'Coxinha Frango 30g', salePrice: 68, availableQuantity: 80 },
];

export default function PedidosScreen() {
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const { data } = useQuery({ queryKey: ['products'], queryFn: () => api<{ data: any[] }>('/products'), retry: false });
  const products = data?.data ?? fallbackProducts;
  return (
    <MobileScreen>
      <OfflineBanner />
      <MobileHeader
        eyebrow="Venda assistida"
        title="Novo pedido"
        description="Monte o carrinho, salve rascunho ou envie para aprovacao."
        right={<StatusPill label="BRL" tone="green" />}
      />
      <MobileInput className="mb-4" placeholder="ID do cliente" value={customerId} onChangeText={setCustomerId} />
      <OrderCart items={items} />
      <SectionTitle title="Selecionar produtos" description="Toque para adicionar ao carrinho." />
      <ProductSelector
        products={products}
        onAdd={(product) =>
          setItems((current) => [
            ...current,
            { productId: product.id, name: product.name, quantity: 1, unitPrice: Number(product.salePrice), discount: 0 },
          ])
        }
      />
      <View className="mb-12 mt-4">
        <ActionButton
          className="py-4"
          onPress={async () => {
            await enqueueSync({
              id: localId('order'),
              entity: 'order',
              action: 'create',
              payload: { customerId, status: 'SENT', items },
              createdAt: new Date().toISOString(),
              attempts: 0,
            });
          }}
        >
          Salvar/enviar pedido
        </ActionButton>
        <Text className="mt-3 text-center text-xs font-bold text-slate-500">Se estiver offline, o pedido entra na fila de sincronizacao.</Text>
      </View>
    </MobileScreen>
  );
}
