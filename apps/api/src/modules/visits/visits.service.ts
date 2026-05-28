import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import type { AuthUser } from '@op/types';
import { customerScope, visitScope } from '../../common/access-scope.js';
import { AuditService } from '../../common/audit.service.js';
import { PrismaService } from '../../common/prisma.service.js';

@Injectable()
export class VisitsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(user: AuthUser, query: Record<string, string>) {
    const data = await this.prisma.visit.findMany({
      where: {
        ...visitScope(user),
        ...(query.customerId ? { customerId: query.customerId } : {}),
        ...(query.sellerId ? { sellerId: query.sellerId } : {}),
      },
      include: { customer: true, seller: true },
      orderBy: { visitDate: 'desc' },
      take: query.limit ? Number(query.limit) : 100,
    });
    return { data };
  }

  async create(input: any, user: AuthUser) {
    const customer = await this.prisma.customer.findFirst({
      where: { id: input.customerId, ...customerScope(user) },
    });
    if (!customer) throw new BadRequestException('Cliente inexistente ou fora do escopo.');
    const sellerId = user.role === 'VENDEDOR' ? user.id : input.sellerId ?? customer.assignedSellerId;
    if (!sellerId) throw new BadRequestException('Visita precisa de vendedor.');
    const visit = await this.prisma.visit.create({
      data: {
        ...input,
        sellerId,
      },
      include: { customer: true, seller: true },
    });
    await this.audit.log({
      userId: user.id,
      action: 'VISIT_CREATED',
      entity: 'Visit',
      entityId: visit.id,
      newValue: visit,
    });
    return { data: visit };
  }

  async byCustomer(customerId: string, user: AuthUser) {
    const customer = await this.prisma.customer.findFirst({ where: { id: customerId, ...customerScope(user) } });
    if (!customer) throw new ForbiddenException('Cliente fora do escopo.');
    const data = await this.prisma.visit.findMany({
      where: { customerId, ...visitScope(user) },
      include: { seller: true },
      orderBy: { visitDate: 'desc' },
    });
    return { data };
  }

  async bySeller(sellerId: string, user: AuthUser) {
    if (user.role === 'VENDEDOR' && user.id !== sellerId) {
      throw new ForbiddenException('Vendedor so pode consultar as proprias visitas.');
    }
    const data = await this.prisma.visit.findMany({
      where: { sellerId, ...visitScope(user) },
      include: { customer: true },
      orderBy: { visitDate: 'desc' },
    });
    return { data };
  }
}
