import { Body, Controller, Post, UsePipes } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { Roles } from '../../common/roles.decorator.js';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { AiService } from './ai.service.js';
import type { AuthUser } from '@op/types';

const customerServiceSchema = z.object({
  phone: z.string().min(8),
  message: z.string().min(1),
  conversationId: z.string().uuid().optional().nullable(),
});

const customerIdSchema = z.object({
  customerId: z.string().uuid(),
});

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('customer-service')
  @Roles('ADMIN', 'GESTOR', 'SUPORTE')
  @UsePipes(new ZodValidationPipe(customerServiceSchema))
  customerService(@Body() body: z.infer<typeof customerServiceSchema>, @CurrentUser() user: AuthUser) {
    return this.aiService.customerService(body, user);
  }

  @Post('suggest-next-action')
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR', 'SUPORTE')
  @UsePipes(new ZodValidationPipe(customerIdSchema))
  suggestNextAction(@Body() body: z.infer<typeof customerIdSchema>) {
    return this.aiService.suggestNextAction(body.customerId);
  }

  @Post('summarize-customer')
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR', 'SUPORTE')
  @UsePipes(new ZodValidationPipe(customerIdSchema))
  summarizeCustomer(@Body() body: z.infer<typeof customerIdSchema>) {
    return this.aiService.summarizeCustomer(body.customerId);
  }

  @Post('suggest-order')
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR', 'SUPORTE')
  @UsePipes(new ZodValidationPipe(customerIdSchema))
  suggestOrder(@Body() body: z.infer<typeof customerIdSchema>) {
    return this.aiService.suggestOrder(body.customerId);
  }
}
