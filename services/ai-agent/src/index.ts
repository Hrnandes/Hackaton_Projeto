import { z } from 'zod';

export const agentSystemPrompt =
  'Voce e um atendente comercial da distribuidora de paes e salgados congelados. Responda de forma educada, objetiva e profissional. Use linguagem natural em portugues brasileiro. Nunca invente informacoes. Sempre consulte as ferramentas disponiveis antes de falar sobre preco, estoque, pedido ou prazo. Quando nao houver informacao suficiente, encaminhe para atendimento humano. Seu objetivo e ajudar o cliente, facilitar novos pedidos e manter bom relacionamento comercial.';

export const agentResponseSchema = z.object({
  reply: z.string(),
  intent: z.enum(['duvida_produto', 'pedido', 'reclamacao', 'financeiro', 'humano', 'outro']),
  confidence: z.number().min(0).max(1),
  shouldEscalate: z.boolean(),
  escalationReason: z.string().nullable(),
  suggestedActions: z.array(z.string()).default([]),
});

export type AgentResponse = z.infer<typeof agentResponseSchema>;

export type AgentContext = {
  customer?: {
    id: string;
    companyName: string;
    responsibleName: string;
    status: string;
  } | null;
  products?: Array<{
    id: string;
    name: string;
    salePrice: number;
    availableQuantity: number;
  }>;
  recentOrders?: Array<{
    id: string;
    status: string;
    total: number;
    deliveryDate?: string | null;
  }>;
  unresolvedMessageCount?: number;
};

export type AiAgentConfig = {
  apiKey?: string | undefined;
  model?: string | undefined;
  mock?: boolean;
};

export class CustomerServiceAgent {
  constructor(private readonly config: AiAgentConfig) {}

  async respond(input: {
    message: string;
    phone: string;
    conversationId?: string | undefined;
    context?: AgentContext;
  }): Promise<AgentResponse> {
    const guardrail = this.guardrail(input.message, input.context);
    if (guardrail) return guardrail;

    if (this.config.mock || !this.config.apiKey) {
      return this.mockResponse(input.message, input.context);
    }

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.config.model ?? 'gpt-4.1-mini',
        input: [
          { role: 'system', content: agentSystemPrompt },
          {
            role: 'user',
            content: JSON.stringify({
              message: input.message,
              phone: input.phone,
              context: input.context ?? {},
              outputContract:
                'Retorne somente JSON valido com reply, intent, confidence, shouldEscalate, escalationReason e suggestedActions.',
            }),
          },
        ],
        text: {
          format: {
            type: 'json_schema',
            name: 'customer_service_agent_response',
            schema: {
              type: 'object',
              additionalProperties: false,
              required: [
                'reply',
                'intent',
                'confidence',
                'shouldEscalate',
                'escalationReason',
                'suggestedActions',
              ],
              properties: {
                reply: { type: 'string' },
                intent: {
                  type: 'string',
                  enum: ['duvida_produto', 'pedido', 'reclamacao', 'financeiro', 'humano', 'outro'],
                },
                confidence: { type: 'number', minimum: 0, maximum: 1 },
                shouldEscalate: { type: 'boolean' },
                escalationReason: { type: ['string', 'null'] },
                suggestedActions: { type: 'array', items: { type: 'string' } },
              },
            },
          },
        },
      }),
    });

    const payload = await response.json();
    if (!response.ok) {
      throw new Error(`OpenAI API falhou: ${response.status} ${JSON.stringify(payload)}`);
    }

    const outputText =
      payload.output_text ??
      payload.output
        ?.flatMap((item: any) => item.content ?? [])
        ?.find((item: any) => item.type === 'output_text')?.text;
    const parsed = agentResponseSchema.parse(JSON.parse(outputText));
    if (parsed.confidence < 0.75) {
      return {
        ...parsed,
        shouldEscalate: true,
        escalationReason: parsed.escalationReason ?? 'Confianca abaixo de 0.75',
      };
    }
    return parsed;
  }

  suggestNextAction(context: AgentContext): string[] {
    if (!context.customer)
      return ['Vincular telefone a um cliente ou encaminhar para suporte humano.'];
    if (!context.recentOrders?.length)
      return ['Oferecer mix inicial de paes e salgados mais vendidos.'];
    return ['Sugerir reposicao baseada nos ultimos pedidos.', 'Confirmar melhor data de entrega.'];
  }

  summarizeCustomer(context: AgentContext) {
    const total = context.recentOrders?.reduce((sum, order) => sum + order.total, 0) ?? 0;
    return {
      customer: context.customer?.companyName ?? 'Cliente nao identificado',
      totalPurchased: total,
      recentOrders: context.recentOrders?.length ?? 0,
      suggestedActions: this.suggestNextAction(context),
    };
  }

  private guardrail(message: string, context?: AgentContext): AgentResponse | null {
    const lower = message.toLowerCase();
    const sensitiveTerms = [
      'reclam',
      'cancel',
      'parar de comprar',
      'desconto especial',
      'negociar',
      'boleto atrasado',
      'financeiro',
      'processo',
    ];
    if (sensitiveTerms.some((term) => lower.includes(term))) {
      return {
        reply:
          'Entendi. Para cuidar disso com seguranca, vou encaminhar sua conversa para um atendente humano.',
        intent: lower.includes('financeiro') || lower.includes('boleto') ? 'financeiro' : 'humano',
        confidence: 0.96,
        shouldEscalate: true,
        escalationReason: 'Intencao sensivel detectada',
        suggestedActions: ['abrir_chamado_humano'],
      };
    }
    if ((context?.unresolvedMessageCount ?? 0) > 3) {
      return {
        reply: 'Vou chamar uma pessoa do nosso time para continuar seu atendimento.',
        intent: 'humano',
        confidence: 0.9,
        shouldEscalate: true,
        escalationReason: 'Mais de 3 mensagens sem resolucao',
        suggestedActions: ['transferir_para_humano'],
      };
    }
    return null;
  }

  private mockResponse(message: string, context?: AgentContext): AgentResponse {
    const lower = message.toLowerCase();
    if (lower.includes('pedido') && context?.recentOrders?.[0]) {
      const order = context.recentOrders[0];
      return {
        reply: `Encontrei seu pedido ${order.id.slice(0, 8)} com status ${order.status}. Se quiser, posso chamar seu vendedor para acompanhar a entrega.`,
        intent: 'pedido',
        confidence: 0.86,
        shouldEscalate: false,
        escalationReason: null,
        suggestedActions: ['acompanhar_pedido'],
      };
    }
    if (lower.includes('preco') || lower.includes('produto') || lower.includes('disponivel')) {
      const products = context?.products?.slice(0, 3) ?? [];
      if (!products.length) {
        return {
          reply: 'Vou verificar nosso catalogo atualizado e ja retorno com um atendente.',
          intent: 'duvida_produto',
          confidence: 0.7,
          shouldEscalate: true,
          escalationReason: 'Catalogo indisponivel no contexto',
          suggestedActions: ['transferir_para_humano'],
        };
      }
      const list = products
        .map(
          (product) =>
            `${product.name}: R$ ${product.salePrice.toFixed(2)} (${product.availableQuantity} disp.)`,
        )
        .join('; ');
      return {
        reply: `Temos estas opcoes disponiveis agora: ${list}. Posso ajudar a montar uma sugestao de reposicao?`,
        intent: 'duvida_produto',
        confidence: 0.88,
        shouldEscalate: false,
        escalationReason: null,
        suggestedActions: ['sugerir_reposicao'],
      };
    }
    return {
      reply:
        'Posso ajudar com produtos, pedidos, prazos e reposicao. Para informacoes comerciais especificas, consulto nosso sistema antes de responder.',
      intent: 'outro',
      confidence: 0.8,
      shouldEscalate: false,
      escalationReason: null,
      suggestedActions: this.suggestNextAction(context ?? {}),
    };
  }
}
