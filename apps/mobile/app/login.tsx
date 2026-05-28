import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { useAuthStore } from '@/store/auth-store';
import { ActionButton, BrandMark, MobileCard, MobileInput, MobileScreen } from '@/components/visual';

export default function LoginScreen() {
  const setSession = useAuthStore((state) => state.setSession);
  return (
    <MobileScreen scroll={false} className="justify-center">
      <MobileCard>
        <View className="mb-7 flex-row items-center gap-4">
          <BrandMark size="lg" />
          <View className="flex-1">
            <Text className="text-xs font-black uppercase tracking-[3px] text-oven">OP Distribuidora</Text>
            <Text className="mt-1 text-sm text-slate-500">Vendas em campo</Text>
          </View>
        </View>
        <Text className="text-4xl font-black text-ink">Entrar</Text>
        <Text className="mt-3 text-base leading-6 text-slate-500">
          Acesse sua carteira, registre visitas e monte pedidos com a mesma operacao do dashboard.
        </Text>
        <MobileInput className="mt-7" placeholder="Email" autoCapitalize="none" />
        <MobileInput className="mt-3" placeholder="Senha" secureTextEntry />
        <ActionButton
          className="mt-5 py-4"
          onPress={() => {
            setSession({ token: 'mock-token', email: 'vendedor1@op.local' });
            router.replace('/home');
          }}
        >
          Entrar no app
        </ActionButton>
        <Text className="mt-5 text-center text-sm font-bold text-oven">Recuperar senha</Text>
      </MobileCard>
    </MobileScreen>
  );
}
