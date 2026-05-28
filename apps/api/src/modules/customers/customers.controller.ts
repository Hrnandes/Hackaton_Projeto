import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UsePipes } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { Roles } from '../../common/roles.decorator.js';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { CustomersService } from './customers.service.js';
import type { AuthUser } from '@op/types';

const customerSchema = z.object({
  companyName: z.string().min(2),
  tradeName: z.string().optional().nullable(),
  document: z.string().min(5),
  stateRegistration: z.string().optional().nullable(),
  responsibleName: z.string().min(2),
  phone: z.string().optional().nullable(),
  whatsapp: z.string().optional().nullable(),
  email: z.string().email().optional().nullable(),
  addressStreet: z.string().min(2),
  addressNumber: z.string().min(1),
  addressDistrict: z.string().min(2),
  addressCity: z.string().min(2),
  addressState: z.string().length(2),
  addressZip: z.string().min(5),
  latitude: z.coerce.number().optional().nullable(),
  longitude: z.coerce.number().optional().nullable(),
  customerType: z.enum(['PADARIA', 'MERCADO', 'RESTAURANTE', 'LANCHERIA', 'HOTEL', 'OUTRO']),
  status: z.enum(['LEAD', 'PROSPECT', 'ACTIVE', 'INACTIVE', 'LOST']).default('LEAD'),
  assignedSellerId: z.string().uuid().optional().nullable(),
  notes: z.string().optional().nullable(),
  whatsappConsent: z.boolean().optional(),
});

const customerPatchSchema = customerSchema.partial();

@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: Record<string, string>) {
    return this.customersService.list(user, query);
  }

  @Get(':id')
  get(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.customersService.get(id, user);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR', 'SUPORTE')
  @UsePipes(new ZodValidationPipe(customerSchema))
  create(@Body() body: z.infer<typeof customerSchema>, @CurrentUser() user: AuthUser) {
    return this.customersService.create(body, user);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR', 'SUPORTE')
  @UsePipes(new ZodValidationPipe(customerPatchSchema))
  update(@Param('id') id: string, @Body() body: z.infer<typeof customerPatchSchema>, @CurrentUser() user: AuthUser) {
    return this.customersService.update(id, body, user);
  }

  @Delete(':id')
  @Roles('ADMIN', 'GESTOR')
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.customersService.remove(id, user);
  }

  @Get(':id/orders')
  orders(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.customersService.orders(id, user);
  }

  @Get(':id/visits')
  visits(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.customersService.visits(id, user);
  }

  @Get(':id/summary')
  summary(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.customersService.summary(id, user);
  }

  @Get(':id/export-data')
  @Roles('ADMIN', 'SUPORTE')
  exportData(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.customersService.exportData(id, user);
  }

  @Post(':id/anonymize')
  @Roles('ADMIN')
  anonymize(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.customersService.anonymize(id, user);
  }
}
