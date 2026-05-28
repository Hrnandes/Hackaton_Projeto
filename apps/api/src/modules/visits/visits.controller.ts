import { Body, Controller, Get, Param, Post, Query, UsePipes } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { Roles } from '../../common/roles.decorator.js';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { VisitsService } from './visits.service.js';
import type { AuthUser } from '@op/types';

const visitSchema = z.object({
  customerId: z.string().uuid(),
  sellerId: z.string().uuid().optional().nullable(),
  visitDate: z.coerce.date().default(() => new Date()),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  objective: z.string().min(2),
  result: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  nextAction: z.string().optional().nullable(),
  nextVisitDate: z.coerce.date().optional().nullable(),
});

@Controller('visits')
export class VisitsController {
  constructor(private readonly visitsService: VisitsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: Record<string, string>) {
    return this.visitsService.list(user, query);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR')
  @UsePipes(new ZodValidationPipe(visitSchema))
  create(@Body() body: z.infer<typeof visitSchema>, @CurrentUser() user: AuthUser) {
    return this.visitsService.create(body, user);
  }

  @Get('by-customer/:customerId')
  byCustomer(@Param('customerId') customerId: string, @CurrentUser() user: AuthUser) {
    return this.visitsService.byCustomer(customerId, user);
  }

  @Get('by-seller/:sellerId')
  bySeller(@Param('sellerId') sellerId: string, @CurrentUser() user: AuthUser) {
    return this.visitsService.bySeller(sellerId, user);
  }
}
