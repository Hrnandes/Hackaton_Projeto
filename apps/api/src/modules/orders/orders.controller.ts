import { Body, Controller, Get, Param, Patch, Post, Query, UsePipes } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { Roles } from '../../common/roles.decorator.js';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { OrdersService } from './orders.service.js';
import type { AuthUser } from '@op/types';

const orderItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.coerce.number().int().positive(),
  discount: z.coerce.number().nonnegative().default(0),
});

const createOrderSchema = z.object({
  customerId: z.string().uuid(),
  sellerId: z.string().uuid().optional().nullable(),
  status: z.enum(['DRAFT', 'SENT']).default('SENT'),
  paymentStatus: z.enum(['PENDING', 'PAID', 'OVERDUE', 'PARTIAL']).default('PENDING'),
  discount: z.coerce.number().nonnegative().default(0),
  notes: z.string().optional().nullable(),
  deliveryDate: z.coerce.date().optional().nullable(),
  warehouseId: z.string().uuid().optional().nullable(),
  items: z.array(orderItemSchema).min(1),
});

const patchOrderSchema = z.object({
  paymentStatus: z.enum(['PENDING', 'PAID', 'OVERDUE', 'PARTIAL']).optional(),
  notes: z.string().optional().nullable(),
  deliveryDate: z.coerce.date().optional().nullable(),
});

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: Record<string, string>) {
    return this.ordersService.list(user, query);
  }

  @Get(':id')
  get(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.ordersService.get(id, user);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR')
  @UsePipes(new ZodValidationPipe(createOrderSchema))
  create(@Body() body: z.infer<typeof createOrderSchema>, @CurrentUser() user: AuthUser) {
    return this.ordersService.create(body, user);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR', 'FINANCEIRO')
  @UsePipes(new ZodValidationPipe(patchOrderSchema))
  update(@Param('id') id: string, @Body() body: z.infer<typeof patchOrderSchema>, @CurrentUser() user: AuthUser) {
    return this.ordersService.update(id, body, user);
  }

  @Post(':id/approve')
  @Roles('ADMIN', 'GESTOR')
  approve(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.ordersService.transition(id, 'APPROVED', user);
  }

  @Post(':id/separate')
  @Roles('ADMIN', 'GESTOR')
  separate(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.ordersService.transition(id, 'SEPARATING', user);
  }

  @Post(':id/deliver')
  @Roles('ADMIN', 'GESTOR')
  deliver(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.ordersService.deliver(id, user);
  }

  @Post(':id/cancel')
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR')
  cancel(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.ordersService.cancel(id, user);
  }
}
