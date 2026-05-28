import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { ActionButton, BrandMark, MobileCard, MobileHeader, MobileScreen, StatusPill } from '@/components/visual';
import { useAuthStore } from '@/store/auth-store';

export default function PerfilScreen() {
  const logout = useAuthStore((state) => state.logout);
  return (
    <MobileScreen>
      <MobileHeader eyebrow="Conta" title="Perfil" description="Dados do vendedor, regiao de atendimento e acesso ao app." />
      <MobileCard dark>
        <View className="flex-row items-center gap-4">
          <BrandMark size="lg" />
          <View className="flex-1">
            <Text className="text-2xl font-black text-white">Vendedor 1</Text>
            <Text className="mt-1 text-sm text-white/60">Equipe comercial</Text>
          </View>
          <StatusPill label="Ativo" tone="green" />
        </View>
        <View className="mt-5 rounded-3xl bg-white/10 p-4">
          <Text className="text-xs font-black uppercase tracking-[2px] text-white/50">Regiao</Text>
          <Text className="mt-1 text-lg font-black text-white">Pelotas</Text>
        </View>
      </MobileCard>
      <MobileCard className="mt-5">
        <Text className="text-xl font-black text-ink">Sincronizacao</Text>
        <Text className="mt-2 text-sm leading-5 text-slate-500">
          Pedidos, clientes e visitas sao salvos localmente quando voce fica sem internet e enviados quando a conexao volta.
        </Text>
      </MobileCard>
      <ActionButton
        className="mt-5 py-4"
        onPress={() => {
          logout();
          router.replace('/login');
        }}
      >
        Sair da conta
      </ActionButton>
    </MobileScreen>
  );
}
