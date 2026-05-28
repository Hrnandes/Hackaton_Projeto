import { Card } from '@op/ui';

export function ConversationPanel({ conversation }: { conversation?: any }) {
  const messages = conversation?.messages ?? [];
  return (
    <Card className="min-h-[420px]">
      <h2 className="text-lg font-black text-slate-950">Historico da conversa</h2>
      <div className="mt-4 space-y-3">
        {messages.map((message: any) => (
          <div
            key={message.id}
            className={`rounded-2xl p-3 text-sm ${
              message.direction === 'OUTBOUND' ? 'ml-auto bg-ink text-dough' : 'mr-auto bg-freezer text-slate-700'
            } max-w-[80%]`}
          >
            {message.content}
          </div>
        ))}
        {!messages.length ? <p className="text-sm text-slate-500">Selecione uma conversa para ver o historico.</p> : null}
      </div>
    </Card>
  );
}
