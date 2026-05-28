import { Card, EmptyState } from '@op/ui';
import { StatusBadge } from './status-badge';

export function WhatsAppInbox({ conversations }: { conversations: any[] }) {
  if (!conversations.length) return <EmptyState title="Inbox vazio" description="Nenhuma conversa aberta agora." />;
  return (
    <div className="space-y-3">
      {conversations.map((conversation) => (
        <Card key={conversation.id} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-bold text-slate-950">{conversation.customer?.tradeName ?? conversation.phone}</p>
              <p className="text-sm text-slate-500">{conversation.messages?.[0]?.content ?? 'Sem mensagens'}</p>
            </div>
            <StatusBadge status={conversation.status} />
          </div>
        </Card>
      ))}
    </div>
  );
}
