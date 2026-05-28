import { BadRequestException, ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { normalizePhone } from '@op/utils';
import { WhatsAppCloudClient } from '@op/whatsapp';
import type { AuthUser } from '@op/types';
import type { Prisma } from '@op/database';
import { AuditService } from '../../common/audit.service.js';
import { PrismaService } from '../../common/prisma.service.js';
import { toPrismaJson } from '../../common/prisma-json.js';
import { WHATSAPP_CLIENT } from '../../integrations/integrations.module.js';
import { AiService } from '../ai/ai.service.js';

@Injectable()
export class WhatsAppService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly aiService: AiService,
    @Inject(WHATSAPP_CLIENT) private readonly client: WhatsAppCloudClient,
  ) {}

  async handleWebhook(input: { body: unknown; rawBody: string; signature?: string | string[] }) {
    if (!this.client.validateSignature(input.rawBody, input.signature)) {
      throw new ForbiddenException('Assinatura Meta invalida.');
    }
    const messages = this.client.extractMessages(input.body);
    const processed = [];

    for (const message of messages) {
      const phone = normalizePhone(message.from);
      const customer = await this.prisma.customer.findFirst({ where: { whatsapp: phone } });
      let conversation = await this.prisma.whatsAppConversation.findFirst({
        where: { phone, status: { not: 'CLOSED' } },
        orderBy: { updatedAt: 'desc' },
      });
      conversation ??= await this.prisma.whatsAppConversation.create({
        data: this.createConversationData(phone, customer?.id),
      });

      await this.prisma.whatsAppMessage.create({
        data: {
          conversationId: conversation.id,
          direction: 'INBOUND',
          phone,
          messageType: this.toMessageType(message.type),
          content: message.text,
          ...(message.senderName ? { senderName: message.senderName } : {}),
          ...(message.messageId ? { whatsappMessageId: message.messageId } : {}),
          metadata: toPrismaJson(message.raw),
        },
      });

      const ai = await this.aiService.customerService({
        phone,
        message: message.text,
        conversationId: conversation.id,
      });
      const agentReply = ai.data;

      if (agentReply.shouldEscalate || customer?.whatsappConsent !== true) {
        await this.prisma.whatsAppConversation.update({
          where: { id: conversation.id },
          data: {
            status: 'WAITING_AGENT',
            lastMessageAt: new Date(),
          },
        });
        processed.push({
          conversationId: conversation.id,
          escalated: true,
          reason: agentReply.escalationReason ?? 'Sem consentimento para resposta automatica',
        });
        continue;
      }

      const sent = await this.client.sendText(phone, agentReply.reply);
      await this.prisma.whatsAppMessage.create({
        data: {
          conversationId: conversation.id,
          direction: 'OUTBOUND',
          senderName: 'Agente OP',
          phone,
          messageType: 'TEXT',
          content: agentReply.reply,
          whatsappMessageId: sent.id,
          metadata: sent.raw as object,
        },
      });
      await this.prisma.whatsAppConversation.update({
        where: { id: conversation.id },
        data: { status: 'WAITING_CUSTOMER', lastMessageAt: new Date() },
      });
      processed.push({ conversationId: conversation.id, sent: true, mocked: sent.mocked });
    }

    return { data: { processed } };
  }

  async sendMessage(
    input: { phone: string; text: string; conversationId?: string | null | undefined },
    user: AuthUser,
  ) {
    const phone = normalizePhone(input.phone);
    const conversation = await this.getOrCreateConversation(
      phone,
      input.conversationId ?? undefined,
    );
    const result = await this.client.sendText(phone, input.text);
    const message = await this.prisma.whatsAppMessage.create({
      data: {
        conversationId: conversation.id,
        direction: 'OUTBOUND',
        senderName: user.name,
        phone,
        messageType: 'TEXT',
        content: input.text,
        whatsappMessageId: result.id,
        metadata: toPrismaJson(result.raw),
      },
    });
    await this.prisma.whatsAppConversation.update({
      where: { id: conversation.id },
      data: { status: 'WAITING_CUSTOMER', lastMessageAt: new Date() },
    });
    await this.audit.log({
      userId: user.id,
      action: 'WHATSAPP_MESSAGE_SENT',
      entity: 'WhatsAppMessage',
      entityId: message.id,
      newValue: message,
    });
    return { data: { message, result } };
  }

  async sendTemplate(input: any, user: AuthUser) {
    const phone = normalizePhone(input.phone);
    const conversation = await this.getOrCreateConversation(
      phone,
      input.conversationId ?? undefined,
    );
    const result = await this.client.sendTemplate(
      phone,
      input.templateName,
      input.languageCode,
      input.variables,
    );
    const message = await this.prisma.whatsAppMessage.create({
      data: {
        conversationId: conversation.id,
        direction: 'OUTBOUND',
        senderName: user.name,
        phone,
        messageType: 'TEMPLATE',
        content: input.templateName,
        whatsappMessageId: result.id,
        metadata: toPrismaJson({ variables: input.variables, raw: result.raw ?? null }),
      },
    });
    await this.audit.log({
      userId: user.id,
      action: 'WHATSAPP_TEMPLATE_SENT',
      entity: 'WhatsAppMessage',
      entityId: message.id,
      newValue: message,
    });
    return { data: { message, result } };
  }

  async conversations(query: Record<string, string>) {
    const data = await this.prisma.whatsAppConversation.findMany({
      where: {
        ...(query.status ? { status: query.status as any } : {}),
        ...(query.phone ? { phone: { contains: normalizePhone(query.phone) } } : {}),
      },
      include: {
        customer: true,
        assignedUser: true,
        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });
    return { data };
  }

  async conversation(id: string) {
    const data = await this.prisma.whatsAppConversation.findUnique({
      where: { id },
      include: {
        customer: true,
        assignedUser: true,
        messages: { orderBy: { createdAt: 'asc' } },
        aiLogs: { orderBy: { createdAt: 'desc' }, take: 10 },
      },
    });
    if (!data) throw new BadRequestException('Conversa nao encontrada.');
    return { data };
  }

  async assign(id: string, userId: string) {
    const data = await this.prisma.whatsAppConversation.update({
      where: { id },
      data: { assignedUserId: userId, status: 'WAITING_AGENT' },
    });
    return { data };
  }

  async close(id: string) {
    const data = await this.prisma.whatsAppConversation.update({
      where: { id },
      data: { status: 'CLOSED' },
    });
    return { data };
  }

  private async getOrCreateConversation(phone: string, conversationId?: string) {
    if (conversationId) {
      const conversation = await this.prisma.whatsAppConversation.findUnique({
        where: { id: conversationId },
      });
      if (!conversation) throw new BadRequestException('Conversa nao encontrada.');
      return conversation;
    }
    const customer = await this.prisma.customer.findFirst({ where: { whatsapp: phone } });
    return (
      (await this.prisma.whatsAppConversation.findFirst({
        where: { phone, status: { not: 'CLOSED' } },
        orderBy: { updatedAt: 'desc' },
      })) ??
      (await this.prisma.whatsAppConversation.create({
        data: this.createConversationData(phone, customer?.id),
      }))
    );
  }

  private createConversationData(
    phone: string,
    customerId?: string | null,
  ): Prisma.WhatsAppConversationUncheckedCreateInput {
    return {
      phone,
      status: 'OPEN',
      lastMessageAt: new Date(),
      ...(customerId ? { customerId } : {}),
    };
  }

  private toMessageType(type: string): 'TEXT' | 'IMAGE' | 'AUDIO' | 'DOCUMENT' | 'INTERACTIVE' {
    if (type === 'image') return 'IMAGE';
    if (type === 'audio') return 'AUDIO';
    if (type === 'document') return 'DOCUMENT';
    if (type === 'interactive') return 'INTERACTIVE';
    return 'TEXT';
  }
}
