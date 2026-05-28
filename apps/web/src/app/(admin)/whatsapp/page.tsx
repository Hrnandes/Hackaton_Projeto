import { Button, Card, Input, PageHeader } from '@op/ui';
import { AiSummaryCard } from '@/components/ai-summary-card';
import { ConversationPanel } from '@/components/conversation-panel';
import { WhatsAppInbox } from '@/components/whatsapp-inbox';
import { safeApi } from '@/lib/api';

const fallback = { data: [{ id: 'conv-1', phone: '555399999999', status: 'OPEN', customer: { tradeName: 'Padaria Centro' }, messages: [{ id: 'm1', content: 'Quero repor pao de queijo', direction: 'INBOUND' }] }] };

export default async function WhatsAppPage() {
  const conversations = await safeApi<typeof fallback>('/whatsapp/conversations', fallback);
  const first = conversations.data[0];
  return (
    <div className="space-y-6">
      <PageHeader title="WhatsApp" description="Inbox, historico, templates, transferencia para humano e resumo automatico por IA." />
      <div className="grid gap-5 lg:grid-cols-[360px_1fr_320px]">
        <WhatsAppInbox conversations={conversations.data} />
        <ConversationPanel conversation={first} />
        <div className="space-y-5">
          <AiSummaryCard />
          <Card>
            <h2 className="text-lg font-black text-slate-950">Enviar mensagem</h2>
            <Input className="mt-4" placeholder="Digite a resposta" />
            <div className="mt-3 flex gap-3">
              <Button>Enviar</Button>
              <Button variant="secondary">Template</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
