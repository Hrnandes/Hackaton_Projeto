import { Text, View } from 'react-native';
import { ActionButton, MobileInput } from './visual';

export function MapPinSheet({ onSave }: { onSave?: () => void }) {
  return (
    <View className="rounded-[32px] border border-ink/10 bg-surface p-5">
      <Text className="text-xl font-black text-ink">Novo pin</Text>
      <Text className="mt-1 text-sm text-slate-500">Marque leads, oportunidades e pontos de interesse.</Text>
      <MobileInput className="mt-4" placeholder="Titulo" />
      <MobileInput className="mt-3" placeholder="Observacoes" />
      <ActionButton className="mt-4 py-4" onPress={onSave}>
        Salvar pin
      </ActionButton>
    </View>
  );
}
