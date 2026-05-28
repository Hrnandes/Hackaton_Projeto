import { Card } from '@op/ui';

export function AiSummaryCard({ summary }: { summary?: any }) {
  return (
    <Card>
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-oven">Resumo IA</p>
      <h3 className="mt-2 text-xl font-black text-slate-950">{summary?.customer ?? 'Cliente nao selecionado'}</h3>
      <p className="mt-3 text-sm text-slate-500">
        Total comprado: {summary?.totalPurchased ?? 0}. Pedidos recentes: {summary?.recentOrders ?? 0}.
      </p>
      <div className="mt-4 space-y-2">
        {(summary?.suggestedActions ?? ['Selecione um cliente para gerar recomendacoes.']).map((action: string) => (
          <p key={action} className="rounded-2xl bg-freezer px-3 py-2 text-sm font-semibold text-slate-700">
            {action}
          </p>
        ))}
      </div>
    </Card>
  );
}
