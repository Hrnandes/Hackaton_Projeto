import { ForbiddenException, Injectable } from '@nestjs/common';
import type { AuthUser } from '@op/types';
import { PrismaService } from '../../common/prisma.service.js';

@Injectable()
export class RoutesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(user: AuthUser, query: Record<string, string>) {
    const data = await this.prisma.route.findMany({
      where: {
        ...this.scope(user),
        ...(query.sellerId ? { sellerId: query.sellerId } : {}),
        ...(query.status ? { status: query.status as any } : {}),
      },
      include: { seller: true, stops: { include: { customer: true }, orderBy: { sequence: 'asc' } } },
      orderBy: { date: 'desc' },
    });
    return { data };
  }

  async create(input: any, user: AuthUser) {
    if (user.role === 'VENDEDOR' && input.sellerId !== user.id) {
      throw new ForbiddenException('Vendedor so cria rota para si mesmo.');
    }
    const data = await this.prisma.route.create({
      data: {
        sellerId: user.role === 'VENDEDOR' ? user.id : input.sellerId,
        date: input.date,
        name: input.name,
        status: input.status,
        stops: { create: input.stops },
      },
      include: { stops: { include: { customer: true } } },
    });
    return { data };
  }

  async get(id: string, user: AuthUser) {
    await this.ensureAccess(id, user);
    const data = await this.prisma.route.findUnique({
      where: { id },
      include: { seller: true, stops: { include: { customer: true }, orderBy: { sequence: 'asc' } } },
    });
    return { data };
  }

  async update(id: string, input: any, user: AuthUser) {
    await this.ensureAccess(id, user);
    const data = await this.prisma.route.update({ where: { id }, data: input });
    return { data };
  }

  async addStop(routeId: string, input: any, user: AuthUser) {
    await this.ensureAccess(routeId, user);
    const data = await this.prisma.routeStop.create({ data: { ...input, routeId }, include: { customer: true } });
    return { data };
  }

  async updateStop(routeId: string, stopId: string, input: any, user: AuthUser) {
    await this.ensureAccess(routeId, user);
    const data = await this.prisma.routeStop.update({ where: { id: stopId }, data: input, include: { customer: true } });
    return { data };
  }

  private scope(user: AuthUser) {
    if (user.role === 'ADMIN') return {};
    if (user.role === 'VENDEDOR') return { sellerId: user.id };
    if (user.role === 'GESTOR') return { seller: { region: user.region ?? undefined } };
    return { id: '__deny__' };
  }

  private async ensureAccess(id: string, user: AuthUser) {
    const route = await this.prisma.route.findFirst({ where: { id, ...this.scope(user) } });
    if (!route) throw new ForbiddenException('Rota fora do escopo.');
  }
}
