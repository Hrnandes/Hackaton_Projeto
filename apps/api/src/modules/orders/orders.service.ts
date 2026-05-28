import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { AuthUser, OrderStatus } from '@op/types';
import { calculateOrderTotals } from '@op/utils';
import { orderScope } from '../../common/access-scope.js';
import { AuditService } from '../../common/audit.service.js';
import { PrismaService } from '../../common/prisma.service.js';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(user: AuthUser, query: Record<string, string>) {
    const data = await this.prisma.order.findMany({
      where: {
        ...orderScope(user),
        ...(query.status ? { status: query.status as any } : {}),
        ...(query.customerId ? { customerId: query.customerId } : {}),
      },
      include: {
        customer: true,
        seller: true,
        items: { include: { product: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: query.limit ? Number(query.limit) : 100,
    });
    return { data };
  }

  async get(id: string, user: AuthUser) {
    await this.ensureAccess(id, user);
    const data = await this.prisma.order.findUnique({
      where: { id },
      include: { customer: true, seller: true, items: { include: { product: true } }, payments: true },
    });
    if (!data) throw new NotFoundException('Pedido nao encontrado.');
    return { data };
  }

  async create(input: any, user: AuthUser) {
    const result = await this.prisma.$transaction(async (tx) => {
      const customer = await tx.customer.findUnique({ where: { id: input.customerId } });
      if (!customer) throw new BadRequestException('Cliente nao encontrado.');
      const sellerId = user.role === 'VENDEDOR' ? user.id : input.sellerId ?? customer.assignedSellerId;
      if (!sellerId) throw new BadRequestException('Pedido precisa de vendedor.');
      const seller = await tx.user.findUnique({ where: { id: sellerId } });
      if (!seller || seller.role !== 'VENDEDOR') throw new BadRequestException('Vendedor invalido.');

      const warehouse =
        input.warehouseId != null
          ? await tx.warehouse.findUnique({ where: { id: input.warehouseId } })
          : await tx.warehouse.findFirst({ orderBy: { createdAt: 'asc' } });
      if (!warehouse) throw new BadRequestException('Deposito nao encontrado.');

      const productIds = input.items.map((item: any) => item.productId);
      const products = await tx.product.findMany({ where: { id: { in: productIds }, active: true } });
      if (products.length !== new Set(productIds).size) {
        throw new BadRequestException('Um ou mais produtos nao existem ou estao inativos.');
      }

      const lineItems = input.items.map((item: any) => {
        const product = products.find((candidate) => candidate.id === item.productId)!;
        const unitPrice = Number(product.salePrice);
        const total = item.quantity * unitPrice - item.discount;
        if (total < 0) throw new BadRequestException(`Desconto invalido para ${product.name}.`);
        return {
          productId: product.id,
          quantity: item.quantity,
          unitPrice,
          discount: item.discount,
          total,
        };
      });
      const totals = calculateOrderTotals(lineItems, input.discount);

      for (const item of lineItems) {
        const stock = await tx.stock.findUnique({
          where: { productId_warehouseId: { productId: item.productId, warehouseId: warehouse.id } },
        });
        const available = stock ? stock.quantity - stock.reservedQuantity : 0;
        if (available < item.quantity) throw new BadRequestException('Estoque insuficiente para o pedido.');
        await tx.stock.update({
          where: { id: stock!.id },
          data: { reservedQuantity: { increment: item.quantity } },
        });
      }

      const order = await tx.order.create({
        data: {
          customerId: input.customerId,
          sellerId,
          status: input.status,
          paymentStatus: input.paymentStatus,
          subtotal: totals.subtotal,
          discount: totals.discount,
          total: totals.total,
          notes: input.notes,
          deliveryDate: input.deliveryDate,
          items: { create: lineItems },
        },
        include: { items: true, customer: true, seller: true },
      });
      return { order, warehouseId: warehouse.id };
    });

    await this.audit.log({
      userId: user.id,
      action: 'ORDER_CREATED',
      entity: 'Order',
      entityId: result.order.id,
      newValue: result,
    });
    return { data: result.order };
  }

  async update(id: string, data: any, user: AuthUser) {
    await this.ensureAccess(id, user);
    const previous = await this.prisma.order.findUniqueOrThrow({ where: { id } });
    const updated = await this.prisma.order.update({ where: { id }, data });
    await this.audit.log({
      userId: user.id,
      action: 'ORDER_UPDATED',
      entity: 'Order',
      entityId: id,
      oldValue: previous,
      newValue: updated,
    });
    return { data: updated };
  }

  async transition(id: string, status: Extract<OrderStatus, 'APPROVED' | 'SEPARATING'>, user: AuthUser) {
    await this.ensureAccess(id, user);
    const previous = await this.prisma.order.findUniqueOrThrow({ where: { id } });
    if (previous.status === 'CANCELLED' || previous.status === 'DELIVERED') {
      throw new BadRequestException('Pedido finalizado nao pode mudar de status.');
    }
    const updated = await this.prisma.order.update({ where: { id }, data: { status } });
    await this.audit.log({
      userId: user.id,
      action: `ORDER_${status}`,
      entity: 'Order',
      entityId: id,
      oldValue: previous,
      newValue: updated,
    });
    return { data: updated };
  }

  async deliver(id: string, user: AuthUser) {
    await this.ensureAccess(id, user);
    const result = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!order) throw new NotFoundException('Pedido nao encontrado.');
      if (order.status === 'CANCELLED') throw new BadRequestException('Pedido cancelado nao pode ser entregue.');
      if (order.status === 'DELIVERED') return order;

      const warehouse = await tx.warehouse.findFirst({ orderBy: { createdAt: 'asc' } });
      if (!warehouse) throw new BadRequestException('Deposito nao encontrado.');

      for (const item of order.items) {
        const stock = await tx.stock.findUnique({
          where: { productId_warehouseId: { productId: item.productId, warehouseId: warehouse.id } },
        });
        if (!stock || stock.quantity < item.quantity || stock.reservedQuantity < item.quantity) {
          throw new BadRequestException('Reserva de estoque inconsistente.');
        }
        await tx.stock.update({
          where: { id: stock.id },
          data: {
            quantity: { decrement: item.quantity },
            reservedQuantity: { decrement: item.quantity },
          },
        });
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            warehouseId: warehouse.id,
            type: 'OUT',
            quantity: item.quantity,
            reason: `Entrega do pedido ${order.id}`,
            referenceType: 'SALE',
            referenceId: order.id,
            createdById: user.id,
          },
        });
      }

      return tx.order.update({ where: { id }, data: { status: 'DELIVERED', deliveryDate: order.deliveryDate ?? new Date() } });
    });

    await this.audit.log({
      userId: user.id,
      action: 'ORDER_DELIVERED',
      entity: 'Order',
      entityId: id,
      newValue: result,
    });
    return { data: result };
  }

  async cancel(id: string, user: AuthUser) {
    await this.ensureAccess(id, user);
    const result = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!order) throw new NotFoundException('Pedido nao encontrado.');
      if (order.status === 'DELIVERED') throw new BadRequestException('Pedido entregue nao pode ser cancelado.');
      if (order.status === 'CANCELLED') return order;
      const warehouse = await tx.warehouse.findFirst({ orderBy: { createdAt: 'asc' } });
      if (!warehouse) throw new BadRequestException('Deposito nao encontrado.');
      for (const item of order.items) {
        const stock = await tx.stock.findUnique({
          where: { productId_warehouseId: { productId: item.productId, warehouseId: warehouse.id } },
        });
        if (stock) {
          await tx.stock.update({
            where: { id: stock.id },
            data: { reservedQuantity: { decrement: Math.min(stock.reservedQuantity, item.quantity) } },
          });
        }
      }
      return tx.order.update({ where: { id }, data: { status: 'CANCELLED' } });
    });

    await this.audit.log({
      userId: user.id,
      action: 'ORDER_CANCELLED',
      entity: 'Order',
      entityId: id,
      newValue: result,
    });
    return { data: result };
  }

  private async ensureAccess(id: string, user: AuthUser) {
    const found = await this.prisma.order.findFirst({
      where: { id, ...orderScope(user) },
      select: { id: true },
    });
    if (!found) throw new ForbiddenException('Pedido fora do seu escopo de acesso.');
  }
}
