import { RoutesWorkspace } from '@/components/routes-workspace';
import { safeApi } from '@/lib/api';

const fallback = {
  data: [
    {
      id: 'route-1',
      name: 'Rota Pelotas Centro',
      date: new Date().toISOString(),
      status: 'PLANNED',
      seller: { name: 'Vendedor 1' },
      stops: [],
    },
  ],
};

export default async function RotasPage() {
  const routes = await safeApi<typeof fallback>('/routes', fallback);
  return <RoutesWorkspace initialRoutes={routes.data} />;
}
