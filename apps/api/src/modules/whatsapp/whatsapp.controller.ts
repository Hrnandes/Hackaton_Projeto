import { Body, Controller, ForbiddenException, Get, Inject, Param, Post, Query, Req, UsePipes } from '@nestjs/common';
import { z } from 'zod';
import { WhatsAppCloudClient } from '@op/whatsapp';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { Public } from '../../common/public.decorator.js';
import { Roles } from '../../common/roles.decorator.js';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { WHATSAPP_CLIENT } from '../../integrations/integrations.module.js';
import { WhatsAppService } from './whatsapp.service.js';
import type { AuthUser } from '@op/types';

const sendMessageSchema = z.object({
  phone: z.string().min(8),
  text: z.string().min(1),
  conversationId: z.string().uuid().optional().nullable(),
});

const sendTemplateSchema = z.object({
  phone: z.string().min(8),
  templateName: z.string().min(1),
  languageCode: z.string().default('pt_BR'),
  variables: z.array(z.union([z.string(), z.number(), z.boolean()])).default([]),
  conversationId: z.string().uuid().optional().nullable(),
});

const assignSchema = z.object({ userId: z.string().uuid() });

@Controller()
export class WhatsAppController {
  constructor(
    private readonly whatsAppService: WhatsAppService,
    @Inject(WHATSAPP_CLIENT) private readonly client: WhatsAppCloudClient,
  ) {}

  @Public()
  @Get('webhooks/whatsapp')
  verifyWebhook(@Query() query: Record<string, string>) {
    const challenge = this.client.verifyWebhook(query['hub.mode'], query['hub.verify_token'], query['hub.challenge']);
    if (!challenge) throw new ForbiddenException('Webhook invalido.');
    return challenge;
  }

  @Public()
  @Post('webhooks/whatsapp')
  receiveWebhook(@Req() request: any, @Body() body: unknown) {
    return this.whatsAppService.handleWebhook({
      body,
      rawBody: request.rawBody?.toString('utf8') ?? JSON.stringify(body),
      signature: request.headers['x-hub-signature-256'],
    });
  }

  @Post('whatsapp/send-message')
  @Roles('ADMIN', 'GESTOR', 'SUPORTE', 'VENDEDOR')
  @UsePipes(new ZodValidationPipe(sendMessageSchema))
  sendMessage(@Body() body: z.infer<typeof sendMessageSchema>, @CurrentUser() user: AuthUser) {
    return this.whatsAppService.sendMessage(body, user);
  }

  @Post('whatsapp/send-template')
  @Roles('ADMIN', 'GESTOR', 'SUPORTE')
  @UsePipes(new ZodValidationPipe(sendTemplateSchema))
  sendTemplate(@Body() body: z.infer<typeof sendTemplateSchema>, @CurrentUser() user: AuthUser) {
    return this.whatsAppService.sendTemplate(body, user);
  }

  @Get('whatsapp/conversations')
  @Roles('ADMIN', 'GESTOR', 'SUPORTE', 'VENDEDOR')
  conversations(@Query() query: Record<string, string>) {
    return this.whatsAppService.conversations(query);
  }

  @Get('whatsapp/conversations/:id')
  @Roles('ADMIN', 'GESTOR', 'SUPORTE', 'VENDEDOR')
  conversation(@Param('id') id: string) {
    return this.whatsAppService.conversation(id);
  }

  @Post('whatsapp/conversations/:id/assign')
  @Roles('ADMIN', 'GESTOR', 'SUPORTE')
  @UsePipes(new ZodValidationPipe(assignSchema))
  assign(@Param('id') id: string, @Body() body: z.infer<typeof assignSchema>) {
    return this.whatsAppService.assign(id, body.userId);
  }

  @Post('whatsapp/conversations/:id/close')
  @Roles('ADMIN', 'GESTOR', 'SUPORTE')
  close(@Param('id') id: string) {
    return this.whatsAppService.close(id);
  }
}
