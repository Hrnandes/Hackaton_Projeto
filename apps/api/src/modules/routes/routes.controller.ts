import { Body, Controller, Get, Param, Patch, Post, Query, UsePipes } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { Roles } from '../../common/roles.decorator.js';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { RoutesService } from './routes.service.js';
import type { AuthUser } from '@op/types';

const routeSchema = z.object({
  sellerId: z.string().uuid(),
  date: z.coerce.date(),
  name: z.string().min(2),
  status: z.enum(['PLANNED', 'IN_PROGRESS', 'FINISHED', 'CANCELLED']).default('PLANNED'),
  stops: z
    .array(
      z.object({
        customerId: z.string().uuid(),
        sequence: z.coerce.number().int().positive(),
        estimatedArrival: z.coerce.date().optional().nullable(),
        notes: z.string().optional().nullable(),
      }),
    )
    .default([]),
});

const routePatchSchema = routeSchema.omit({ stops: true }).partial();
const stopSchema = z.object({
  customerId: z.string().uuid(),
  sequence: z.coerce.number().int().positive(),
  estimatedArrival: z.coerce.date().optional().nullable(),
  visited: z.boolean().default(false),
  notes: z.string().optional().nullable(),
});
const stopPatchSchema = stopSchema.partial();

@Controller('routes')
export class RoutesController {
  constructor(private readonly routesService: RoutesService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: Record<string, string>) {
    return this.routesService.list(user, query);
  }

  @Post()
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR')
  @UsePipes(new ZodValidationPipe(routeSchema))
  create(@Body() body: z.infer<typeof routeSchema>, @CurrentUser() user: AuthUser) {
    return this.routesService.create(body, user);
  }

  @Get(':id')
  get(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.routesService.get(id, user);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR')
  @UsePipes(new ZodValidationPipe(routePatchSchema))
  update(@Param('id') id: string, @Body() body: z.infer<typeof routePatchSchema>, @CurrentUser() user: AuthUser) {
    return this.routesService.update(id, body, user);
  }

  @Post(':id/stops')
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR')
  @UsePipes(new ZodValidationPipe(stopSchema))
  addStop(@Param('id') id: string, @Body() body: z.infer<typeof stopSchema>, @CurrentUser() user: AuthUser) {
    return this.routesService.addStop(id, body, user);
  }

  @Patch(':id/stops/:stopId')
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR')
  @UsePipes(new ZodValidationPipe(stopPatchSchema))
  updateStop(
    @Param('id') id: string,
    @Param('stopId') stopId: string,
    @Body() body: z.infer<typeof stopPatchSchema>,
    @CurrentUser() user: AuthUser,
  ) {
    return this.routesService.updateStop(id, stopId, body, user);
  }
}
