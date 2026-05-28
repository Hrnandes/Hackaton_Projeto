import { Body, Controller, Get, Post, Query, UsePipes } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { Roles } from '../../common/roles.decorator.js';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { StockService } from './stock.service.js';
import type { AuthUser } from '@op/types';

const stockMovementSchema = z.object({
  productId: z.string().uuid(),
  warehouseId: z.string().uuid(),
  type: z.enum(['IN', 'OUT', 'ADJUSTMENT', 'RETURN', 'LOSS']),
  quantity: z.coerce.number().int(),
  reason: z.string().optional().nullable(),
  referenceType: z.enum(['PURCHASE', 'SALE', 'MANUAL', 'RETURN', 'DAMAGE']).optional().nullable(),
  referenceId: z.string().optional().nullable(),
});

@Controller('stock')
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  list(@Query() query: Record<string, string>) {
    return this.stockService.list(query);
  }

  @Post('movement')
  @Roles('ADMIN', 'GESTOR', 'FINANCEIRO')
  @UsePipes(new ZodValidationPipe(stockMovementSchema))
  movement(@Body() body: z.infer<typeof stockMovementSchema>, @CurrentUser() user: AuthUser) {
    return this.stockService.createMovement(body, user);
  }

  @Get('movements')
  movements(@Query() query: Record<string, string>) {
    return this.stockService.movements(query);
  }

  @Get('low-stock')
  lowStock() {
    return this.stockService.lowStock();
  }
}
