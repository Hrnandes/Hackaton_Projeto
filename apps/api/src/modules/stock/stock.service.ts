import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import type { AuthUser } from '@op/types';
import { AuditService } from '../../common/audit.service.js';
import { PrismaService } from '../../common/prisma.service.js';

@Injectable()
export class StockService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(query: Record<string, string>) {
    const data = await this.prisma.stock.findMany({
      where: {
        ...(query.productId ? { productId: query.productId } : {}),
        ...(query.warehouseId ? { warehouseId: query.warehouseId } : {}),
      },
      include: { product: true, warehouse: true },
      orderBy: { product: { name: 'asc' } },
    });
    return {
      data: data.map((stock) => ({
        ...stock,
        availableQuantity: stock.quantity - stock.reservedQuantity,
      })),
    };
  }

  async createMovement(input: any, user: AuthUser) {
    if ((input.type === 'OUT' || input.type === 'LOSS') && !input.reason) {
      throw new BadRequestException('Saida manual ou perda exige motivo.');
    }
    if (input.type === 'ADJUSTMENT' && user.role !== 'ADMIN' && user.role !== 'GESTOR') {
      throw new ForbiddenException('Ajuste de estoque exige ADMIN ou GESTOR.');
    }
    if (input.type !== 'ADJUSTMENT' && input.quantity <= 0) {
      throw new BadRequestException('Quantidade deve ser positiva.');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const stock = await tx.stock.upsert({
        where: { productId_warehouseId: { productId: input.productId, warehouseId: input.warehouseId } },
        create: {
          productId: input.productId,
          warehouseId: input.warehouseId,
          quantity: 0,
          reservedQuantity: 0,
        },
        update: {},
      });

      const delta = this.stockDelta(input.type, input.quantity);
      if (stock.quantity + delta < 0) {
        throw new BadRequestException('Estoque insuficiente para a movimentacao.');
      }

      const updatedStock = await tx.stock.update({
        where: { id: stock.id },
        data: { quantity: { increment: delta } },
        include: { product: true, warehouse: true },
      });
      const movement = await tx.stockMovement.create({
        data: {
          productId: input.productId,
          warehouseId: input.warehouseId,
          type: input.type,
          quantity: input.quantity,
          reason: input.reason,
          referenceType: input.referenceType ?? 'MANUAL',
          referenceId: input.referenceId,
          createdById: user.id,
        },
      });
      return { updatedStock, movement };
    });

    await this.audit.log({
      userId: user.id,
      action: 'STOCK_MOVEMENT_CREATED',
      entity: 'StockMovement',
      entityId: result.movement.id,
      newValue: result,
    });
    return { data: result };
  }

  async movements(query: Record<string, string>) {
    const data = await this.prisma.stockMovement.findMany({
      where: {
        ...(query.productId ? { productId: query.productId } : {}),
        ...(query.warehouseId ? { warehouseId: query.warehouseId } : {}),
        ...(query.type ? { type: query.type as any } : {}),
      },
      include: { product: true, warehouse: true, createdBy: true },
      orderBy: { createdAt: 'desc' },
      take: query.limit ? Number(query.limit) : 100,
    });
    return { data };
  }

  async lowStock() {
    const stocks = await this.prisma.stock.findMany({
      include: { product: true, warehouse: true },
      orderBy: { product: { name: 'asc' } },
    });
    return {
      data: stocks
        .map((stock) => ({
          ...stock,
          availableQuantity: stock.quantity - stock.reservedQuantity,
        }))
        .filter((stock) => stock.availableQuantity <= stock.product.minimumStock),
    };
  }

  private stockDelta(type: string, quantity: number) {
    if (type === 'IN' || type === 'RETURN') return quantity;
    if (type === 'OUT' || type === 'LOSS') return -quantity;
    return quantity;
  }
}
