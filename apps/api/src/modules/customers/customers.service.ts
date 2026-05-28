import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import type { AuthUser } from '@op/types';
import { customerScope } from '../../common/access-scope.js';
import { AuditService } from '../../common/audit.service.js';
import { PrismaService } from '../../common/prisma.service.js';

@Injectable()
export class CustomersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(user: AuthUser, query: Record<string, string>) {
    const where = {
      ...customerScope(user),
      ...(query.city ? { addressCity: { contains: query.city, mode: 'insensitive' as const } } : {}),
      ...(query.status ? { status: query.status as any } : {}),
      ...(query.sellerId ? { assignedSellerId: query.sellerId } : {}),
      ...(query.type ? { customerType: query.type as any } : {}),
    };
    const customers = await this.prisma.customer.findMany({
      where,
      include: { assignedSeller: { select: { id: true, name: true, region: true } } },
      orderBy: { updatedAt: 'desc' },
      take: query.limit ? Number(query.limit) : 100,
    });
    return { data: customers };
  }

  async get(id: string, user: AuthUser) {
    await this.ensureAccess(id, user);
    const customer = await this.prisma.customer.findUnique({
      where: { id },
      include: {
        assignedSeller: true,
        orders: { orderBy: { createdAt: 'desc' }, take: 10, include: { items: { include: { product: true } } } },
        visits: { orderBy: { visitDate: 'desc' }, take: 10 },
      },
    });
    if (!customer) throw new NotFoundException('Cliente nao encontrado.');
    return { data: customer };
  }

  async create(data: any, user: AuthUser) {
    const payload = {
      ...data,
      assignedSellerId: data.assignedSellerId ?? (user.role === 'VENDEDOR' ? user.id : data.assignedSellerId),
      whatsappConsentAt: data.whatsappConsent ? new Date() : undefined,
    };
    const customer = await this.prisma.customer.create({ data: payload });
    await this.audit.log({
      userId: user.id,
      action: 'CUSTOMER_CREATED',
      entity: 'Customer',
      entityId: customer.id,
      newValue: customer,
    });
    return { data: customer };
  }

  async update(id: string, data: any, user: AuthUser) {
    await this.ensureAccess(id, user);
    const previous = await this.prisma.customer.findUniqueOrThrow({ where: { id } });
    const updated = await this.prisma.customer.update({
      where: { id },
      data: {
        ...data,
        whatsappConsentAt: data.whatsappConsent === true ? new Date() : undefined,
      },
    });
    await this.audit.log({
      userId: user.id,
      action: 'CUSTOMER_UPDATED',
      entity: 'Customer',
      entityId: id,
      oldValue: previous,
      newValue: updated,
    });
    return { data: updated };
  }

  async remove(id: string, user: AuthUser) {
    await this.ensureAccess(id, user);
    const previous = await this.prisma.customer.findUniqueOrThrow({ where: { id } });
    const updated = await this.prisma.customer.update({ where: { id }, data: { status: 'INACTIVE' } });
    await this.audit.log({
      userId: user.id,
      action: 'CUSTOMER_DEACTIVATED',
      entity: 'Customer',
      entityId: id,
      oldValue: previous,
      newValue: updated,
    });
    return { data: updated };
  }

  async orders(id: string, user: AuthUser) {
    await this.ensureAccess(id, user);
    const orders = await this.prisma.order.findMany({
      where: { customerId: id },
      include: { items: { include: { product: true } }, seller: true },
      orderBy: { createdAt: 'desc' },
    });
    return { data: orders };
  }

  async visits(id: string, user: AuthUser) {
    await this.ensureAccess(id, user);
    const visits = await this.prisma.visit.findMany({
      where: { customerId: id },
      include: { seller: true },
      orderBy: { visitDate: 'desc' },
    });
    return { data: visits };
  }

  async summary(id: string, user: AuthUser) {
    await this.ensureAccess(id, user);
    const [customer, aggregate, lastOrder, topProducts] = await Promise.all([
      this.prisma.customer.findUnique({ where: { id }, include: { assignedSeller: true } }),
      this.prisma.order.aggregate({
        where: { customerId: id, status: 'DELIVERED' },
        _sum: { total: true },
        _count: true,
      }),
      this.prisma.order.findFirst({ where: { customerId: id }, orderBy: { createdAt: 'desc' } }),
      this.prisma.orderItem.groupBy({
        by: ['productId'],
        where: { order: { customerId: id, status: 'DELIVERED' } },
        _sum: { quantity: true, total: true },
        orderBy: { _sum: { total: 'desc' } },
        take: 5,
      }),
    ]);
    return {
      data: {
        customer,
        totalPurchased: Number(aggregate._sum.total ?? 0),
        orderCount: aggregate._count,
        lastOrder,
        topProducts,
        isInactiveAlert: !lastOrder || lastOrder.createdAt < new Date(Date.now() - 60 * 86_400_000),
        isStrategic: aggregate._count >= 3,
      },
    };
  }

  async exportData(id: string, user: AuthUser) {
    await this.ensureAccess(id, user);
    const data = await this.prisma.customer.findUnique({
      where: { id },
      include: {
        assignedSeller: true,
        orders: { include: { items: { include: { product: true } }, payments: true } },
        visits: true,
        mapPins: true,
        conversations: { include: { messages: true, aiLogs: true } },
      },
    });
    return { data };
  }

  async anonymize(id: string, user: AuthUser) {
    await this.ensureAccess(id, user);
    const previous = await this.prisma.customer.findUniqueOrThrow({ where: { id } });
    const updated = await this.prisma.customer.update({
      where: { id },
      data: {
        companyName: `Cliente anonimizado ${id.slice(0, 8)}`,
        tradeName: null,
        document: `anon-${id}`,
        stateRegistration: null,
        responsibleName: 'Anonimizado',
        phone: null,
        whatsapp: null,
        email: null,
        notes: null,
        whatsappConsent: false,
        whatsappConsentAt: null,
        status: 'INACTIVE',
        anonymizedAt: new Date(),
      },
    });
    await this.audit.log({
      userId: user.id,
      action: 'CUSTOMER_ANONYMIZED',
      entity: 'Customer',
      entityId: id,
      oldValue: previous,
      newValue: updated,
    });
    return { data: updated };
  }

  private async ensureAccess(id: string, user: AuthUser) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, ...customerScope(user) },
      select: { id: true },
    });
    if (!customer) throw new ForbiddenException('Cliente fora do seu escopo de acesso.');
  }
}
