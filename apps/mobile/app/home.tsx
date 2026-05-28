import { Link } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';
import { OfflineBanner } from '@/components/offline-banner';
import { SyncStatus } from '@/components/sync-status';
import { BrandMark, MetricTile, MobileCard, MobileHeader, MobileScreen, SectionTitle } from '@/components/visual';

const shortcuts = [
  ['Clientes', '/clientes'],
  ['Novo cliente', '/novo-cliente'],
  ['Novo pedido', '/pedidos'],
  ['Nova visita', '/visitas'],
  ['Mapa', '/mapa'],
  ['Rota do dia', '/rotas'],
] as const;

export default function HomeScreen() {
  return (
    <MobileScreen>
      <OfflineBanner />
      <MobileHeader
        eyebrow="Minha operacao"
        title="Home vendedor"
        description="Resumo do dia, atalhos comerciais e sincronizacao com o dashboard."
        right={<SyncStatus />}
      />
      <MobileCard dark className="mb-5 overflow-hidden">
        <View className="flex-row items-center gap-4">
          <BrandMark />
          <View className="flex-1">
            <Text className="text-xs font-black uppercase tracking-[3px] text-dough">Rota quente</Text>
            <Text className="mt-1 text-2xl font-black text-white">Pelotas Centro</Text>
            <Text className="mt-1 text-sm text-white/70">4 visitas, 2 pedidos pendentes e 12 clientes proximos.</Text>
          </View>
        </View>
      </MobileCard>
      <View className="flex-row gap-3">
        <MetricTile label="Vendas do dia" value="R$ 2.480" hint="Meta 68%" accent />
        <MetricTile label="Pendentes" value="6" hint="Pedidos enviados" />
      </View>
      <View className="flex-row gap-3">
        <MetricTile label="Visitas" value="4" hint="Agendadas hoje" />
        <MetricTile label="Proximos" value="12" hint="Raio de 10 km" />
      </View>
      <SectionTitle title="Acoes rapidas" description="Fluxo de campo com poucos toques." />
      <View className="flex-row flex-wrap gap-3 pb-12">
        {shortcuts.map(([label, href], index) => (
          <Link key={href} href={href as any} asChild>
            <TouchableOpacity className={`rounded-2xl px-4 py-4 ${index === 0 || index === 2 ? 'bg-ink' : 'bg-surface'}`}>
              <Text className={`font-black ${index === 0 || index === 2 ? 'text-white' : 'text-ink'}`}>{label}</Text>
            </TouchableOpacity>
          </Link>
        ))}
      </View>
    </MobileScreen>
  );
}
