import { Inject, Injectable } from '@nestjs/common';
import { CustomerServiceAgent, type AgentContext } from '@op/ai-agent';
import type { AuthUser } from '@op/types';
import { AI_AGENT } from '../../integrations/integrations.module.js';
import { PrismaService } from '../../common/prisma.service.js';

@Injectable()
export class AiService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AI_AGENT) private readonly agent: CustomerServiceAgent,
  ) {}

  async customerService(
    input: { phone: string; message: string; conversationId?: string | null | undefined },
    user?: AuthUser,
  ) {
    const conversationId = input.conversationId ?? undefined;
    const context = await this.buildContext({
      phone: input.phone,
      ...(conversationId ? { conversationId } : {}),
    });
    const response = await this.agent.respond({
      phone: input.phone,
      message: input.message,
      ...(conversationId ? { conversationId } : {}),
      context,
    });
    if (conversationId) {
      await this.prisma.aiAgentLog.create({
        data: {
          conversationId,
          input: input.message,
          output: response.reply,
          intent: response.intent,
          confidence: response.confidence,
          escalatedToHuman: response.shouldEscalate,
          escalationReason: response.escalationReason,
        },
      });
      if (response.shouldEscalate) {
        await this.prisma.whatsAppConversation.update({
          where: { id: conversationId },
          data: {
            status: 'WAITING_AGENT',
            ...(user?.id ? { assignedUserId: user.id } : {}),
          },
        });
      }
    }
    return { data: response };
  }

  async suggestNextAction(customerId: string) {
    const context = await this.buildContext({ customerId });
    return { data: this.agent.suggestNextAction(context) };
  }

  async summarizeCustomer(customerId: string) {
    const context = await this.buildContext({ customerId });
    return { data: this.agent.summarizeCustomer(context) };
  }

  async suggestOrder(customerId: string) {
    const items = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      where: { order: { customerId, status: 'DELIVERED' } },
      _sum: { quantity: true, total: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 6,
    });
    const products = await this.prisma.product.findMany({
      where: {
        active: true,
        ...(items.length ? { id: { in: items.map((item) => item.productId) } } : {}),
      },
      include: { stocks: true },
      ...(items.length ? {} : { take: 6 }),
    });
    return {
      data: products.map((product) => ({
        productId: product.id,
        name: product.name,
        suggestedQuantity:
          Math.max(
            1,
            Math.round(
              (items.find((item) => item.productId === product.id)?._sum.quantity ?? 4) / 2,
            ),
          ) || 1,
        unitPrice: Number(product.salePrice),
        availableQuantity: product.stocks.reduce(
          (sum, stock) => sum + stock.quantity - stock.reservedQuantity,
          0,
        ),
      })),
    };
  }

  async buildContext(input: {
    phone?: string;
    customerId?: string;
    conversationId?: string | undefined;
  }): Promise<AgentContext> {
    const customer =
      input.customerId != null
        ? await this.prisma.customer.findUnique({ where: { id: input.customerId } })
        : input.phone
          ? await this.prisma.customer.findFirst({ where: { whatsapp: input.phone } })
          : null;
    const [products, recentOrders, unresolvedMessageCount] = await Promise.all([
      this.prisma.product.findMany({
        where: { active: true },
        include: { stocks: true },
        orderBy: { name: 'asc' },
        take: 20,
      }),
      customer
        ? this.prisma.order.findMany({
            where: { customerId: customer.id },
            orderBy: { createdAt: 'desc' },
            take: 5,
          })
        : Promise.resolve([]),
      input.conversationId
        ? this.prisma.whatsAppMessage.count({
            where: { conversationId: input.conversationId, direction: 'INBOUND' },
          })
        : Promise.resolve(0),
    ]);

    return {
      customer: customer
        ? {
            id: customer.id,
            companyName: customer.companyName,
            responsibleName: customer.responsibleName,
            status: customer.status,
          }
        : null,
      products: products.map((product) => ({
        id: product.id,
        name: product.name,
        salePrice: Number(product.salePrice),
        availableQuantity: product.stocks.reduce(
          (sum, stock) => sum + stock.quantity - stock.reservedQuantity,
          0,
        ),
      })),
      recentOrders: recentOrders.map((order) => ({
        id: order.id,
        status: order.status,
        total: Number(order.total),
        deliveryDate: order.deliveryDate?.toISOString() ?? null,
      })),
      unresolvedMessageCount,
    };
  }
}
