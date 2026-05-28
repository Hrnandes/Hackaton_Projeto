import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, Query, UsePipes } from '@nestjs/common';
import { z } from 'zod';
import { GoogleMapsService } from '@op/maps';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { Roles } from '../../common/roles.decorator.js';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { MAPS_CLIENT } from '../../integrations/integrations.module.js';
import { MapService } from './map.service.js';
import type { AuthUser } from '@op/types';

const pinSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional().nullable(),
  type: z.enum(['CLIENTE', 'LEAD', 'CONCORRENTE', 'PONTO_INTERESSE', 'EQUIPAMENTO', 'OPORTUNIDADE']),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  address: z.string().optional().nullable(),
  isPublic: z.boolean().default(true),
  customerId: z.string().uuid().optional().nullable(),
  metadata: z.record(z.unknown()).optional().nullable(),
});
const pinPatchSchema = pinSchema.partial();
const geocodeSchema = z.object({ address: z.string().min(3) });
const reverseSchema = z.object({ latitude: z.coerce.number(), longitude: z.coerce.number() });

@Controller('map')
export class MapController {
  constructor(
    private readonly mapService: MapService,
    @Inject(MAPS_CLIENT) private readonly maps: GoogleMapsService,
  ) {}

  @Get('pins')
  pins(@CurrentUser() user: AuthUser, @Query() query: Record<string, string>) {
    return this.mapService.pins(user, query);
  }

  @Post('pins')
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR', 'SUPORTE')
  @UsePipes(new ZodValidationPipe(pinSchema))
  createPin(@Body() body: z.infer<typeof pinSchema>, @CurrentUser() user: AuthUser) {
    return this.mapService.createPin(body, user);
  }

  @Patch('pins/:id')
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR', 'SUPORTE')
  @UsePipes(new ZodValidationPipe(pinPatchSchema))
  updatePin(@Param('id') id: string, @Body() body: z.infer<typeof pinPatchSchema>, @CurrentUser() user: AuthUser) {
    return this.mapService.updatePin(id, body, user);
  }

  @Delete('pins/:id')
  @Roles('ADMIN', 'GESTOR', 'VENDEDOR')
  deletePin(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.mapService.deletePin(id, user);
  }

  @Get('heatmap')
  heatmap(@CurrentUser() user: AuthUser, @Query() query: Record<string, string>) {
    return this.mapService.heatmap(user, query);
  }

  @Get('nearby-customers')
  nearby(@CurrentUser() user: AuthUser, @Query() query: Record<string, string>) {
    return this.mapService.nearbyCustomers(user, query);
  }

  @Post('geocode')
  @UsePipes(new ZodValidationPipe(geocodeSchema))
  geocode(@Body() body: z.infer<typeof geocodeSchema>) {
    return this.maps.geocode(body.address).then((data) => ({ data }));
  }

  @Post('reverse-geocode')
  @UsePipes(new ZodValidationPipe(reverseSchema))
  reverse(@Body() body: z.infer<typeof reverseSchema>) {
    return this.maps.reverseGeocode(body.latitude, body.longitude).then((data) => ({ data }));
  }
}
