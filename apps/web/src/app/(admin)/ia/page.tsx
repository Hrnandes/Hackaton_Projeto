import { Card, Input, PageHeader, Select } from '@op/ui';
import { AiSummaryCard } from '@/components/ai-summary-card';

export default function IaPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="IA / Configuracoes do agente" description="Prompt base, horario de atendimento, automacoes, transferencia humana e base de conhecimento." />
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <Card className="space-y-4">
          <label className="block text-sm font-semibold text-slate-700">Prompt base</label>
          <textarea
            className="min-h-40 w-full rounded-2xl border border-slate-200 p-4 text-sm outline-none focus:ring-4 focus:ring-slate-100"
            defaultValue="Voce e um atendente comercial da distribuidora de paes e salgados congelados..."
          />
          <div className="grid gap-4 md:grid-cols-2">
            <Input placeholder="Horario de atendimento" defaultValue="08:00-18:00" />
            <Select defaultValue="profissional">
              <option value="profissional">Tom profissional</option>
              <option value="consultivo">Tom consultivo</option>
              <option value="direto">Tom direto</option>
            </Select>
          </div>
          <Input placeholder="Regras de transferencia para humano" defaultValue="reclamacao, financeiro, desconto especial, baixa confianca" />
          <Input placeholder="Produtos permitidos para sugestao" defaultValue="Somente produtos ativos e com estoque disponivel" />
        </Card>
        <AiSummaryCard summary={{ customer: 'Preview do agente', totalPurchased: 0, recentOrders: 0, suggestedActions: ['Nunca inventar preco, estoque ou prazo.', 'Escalar quando confianca < 0.75.'] }} />
      </div>
    </div>
  );
}
