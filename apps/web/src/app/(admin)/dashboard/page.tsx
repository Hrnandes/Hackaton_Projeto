import { PageHeader } from '@op/ui';
import { MoneyCard } from '@/components/money-card';
import { MetricCard } from '@/components/metric-card';
import { DashboardCharts } from '@/components/sales-charts';
import { fallbackSummary } from '@/lib/mock-data';
import { safeApi } from '@/lib/api';

export default async function DashboardPage() {
  const summary = await safeApi<typeof fallbackSummary>('/dashboard/summary', fallbackSummary);
  const data = summary.data;
  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Visao executiva da distribuicao: vendas, pedidos, estoque, clientes e WhatsApp."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MoneyCard
          title="Faturamento do mes"
          value={data.monthlyRevenue}
          hint="Pedidos entregues no periodo"
        />
        <MetricCard
          title="Pedidos pendentes"
          value={data.pendingOrders}
          hint="Enviados, aprovados e em separacao"
        />
        <MetricCard
          title="Pedidos entregues"
          value={data.deliveredOrders}
          hint="Entregas confirmadas no mes"
        />
        <MetricCard
          title="Clientes ativos"
          value={data.activeCustomers}
          hint="Carteira com status ativo"
        />
        <MetricCard
          title="Clientes inativos"
          value={data.inactiveCustomers}
          hint="Sem compra recente ou inativos"
        />
        <MetricCard
          title="Estoque baixo"
          value={data.lowStockProducts}
          hint="Produtos abaixo do minimo"
        />
        <MetricCard
          title="WhatsApp aberto"
          value={data.openWhatsApp}
          hint="Conversas abertas ou aguardando agente"
        />
        <MoneyCard
          title="Ticket medio"
          value={data.averageTicket}
          hint="Media dos pedidos entregues"
        />
      </div>
      <DashboardCharts />
    </div>
  );
}
