import { PageHeader, Select } from '@op/ui';
import { CommercialMap } from '@/components/commercial-map';
import { safeApi } from '@/lib/api';

const fallbackPins = {
  data: [
    { id: 'pin-1', title: 'Padaria Centro', type: 'CLIENTE', latitude: -31.765, longitude: -52.337, description: 'Cliente ativo' },
    { id: 'pin-2', title: 'Lead Avenida', type: 'LEAD', latitude: -31.745, longitude: -52.317, description: 'Oportunidade de prospeccao' },
  ],
};

const fallbackHeat = { data: [{ latitude: -31.765, longitude: -52.337, weight: 12 }, { latitude: -31.745, longitude: -52.317, weight: 7 }] };

export default async function MapaPage() {
  const pins = await safeApi<typeof fallbackPins>('/map/pins', fallbackPins);
  const heatmap = await safeApi<typeof fallbackHeat>('/map/heatmap', fallbackHeat);
  return (
    <div className="space-y-6">
      <PageHeader title="Mapa comercial" description="Google Maps com Advanced Markers, clusterizacao e mapa de calor via deck.gl HeatmapLayer." />
      <div className="grid gap-3 md:grid-cols-4">
        <Select><option>Todos os pins</option><option>CLIENTE</option><option>LEAD</option><option>CONCORRENTE</option><option>OPORTUNIDADE</option></Select>
        <Select><option>Todos os vendedores</option></Select>
        <Select><option>Ultimos 90 dias</option><option>Mes atual</option><option>Ultimos 30 dias</option></Select>
      </div>
      <CommercialMap pins={pins.data as any} heatmap={heatmap.data} />
    </div>
  );
}
