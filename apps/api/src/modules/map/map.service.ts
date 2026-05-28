import { ForbiddenException, Injectable } from '@nestjs/common';
import { calculateHeatmapWeight, distanceInKm } from '@op/maps';
import type { AuthUser } from '@op/types';
import { customerScope, pinScope } from '../../common/access-scope.js';
import { PrismaService } from '../../common/prisma.service.js';

@Injectable()
export class MapService {
  constructor(private readonly prisma: PrismaService) {}

  async pins(user: AuthUser, query: Record<string, string>) {
    const data = await this.prisma.mapPin.findMany({
      where: {
        ...pinScope(user),
        ...(query.type ? { type: query.type as any } : {}),
      },
      include: { customer: true, createdBy: { select: { id: true, name: true } } },
      orderBy: { updatedAt: 'desc' },
    });
    return { data };
  }

  async createPin(input: any, user: AuthUser) {
    const data = await this.prisma.mapPin.create({
      data: { ...input, createdById: user.id },
      include: { customer: true },
    });
    return { data };
  }

  async updatePin(id: string, input: any, user: AuthUser) {
    await this.ensurePinAccess(id, user);
    const data = await this.prisma.mapPin.update({
      where: { id },
      data: input,
      include: { customer: true },
    });
    return { data };
  }

  async deletePin(id: string, user: AuthUser) {
    await this.ensurePinAccess(id, user);
    await this.prisma.mapPin.delete({ where: { id } });
    return { data: { ok: true } };
  }

  async heatmap(user: AuthUser, query: Record<string, string>) {
    const from = query.from ? new Date(query.from) : new Date(Date.now() - 90 * 86_400_000);
    const to = query.to ? new Date(query.to) : new Date();
    const customers = await this.prisma.customer.findMany({
      where: {
        ...customerScope(user),
        latitude: { not: null },
        longitude: { not: null },
      },
      include: {
        orders: {
          where: { status: 'DELIVERED', createdAt: { gte: from, lte: to } },
          select: { total: true, createdAt: true },
        },
        visits: {
          where: { visitDate: { gte: from, lte: to } },
          select: { id: true },
        },
      },
    });
    const data = customers
      .map((customer) => {
        const totalPurchased = customer.orders.reduce((sum, order) => sum + Number(order.total), 0);
        const lastPurchaseAt = customer.orders.sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
        )[0]?.createdAt;
        return {
          latitude: Number(customer.latitude),
          longitude: Number(customer.longitude),
          weight: calculateHeatmapWeight({
            totalPurchased,
            orderCount: customer.orders.length,
            visitCount: customer.visits.length,
            ...(lastPurchaseAt ? { lastPurchaseAt } : {}),
          }),
        };
      })
      .filter((point) => point.weight > 0);
    return { data };
  }

  async nearbyCustomers(user: AuthUser, query: Record<string, string>) {
    const latitude = Number(query.latitude);
    const longitude = Number(query.longitude);
    const radiusKm = Number(query.radiusKm ?? 10);
    const customers = await this.prisma.customer.findMany({
      where: {
        ...customerScope(user),
        latitude: { not: null },
        longitude: { not: null },
      },
      include: { assignedSeller: true },
    });
    const data = customers
      .map((customer) => ({
        ...customer,
        distanceKm: distanceInKm(
          { latitude, longitude },
          { latitude: Number(customer.latitude), longitude: Number(customer.longitude) },
        ),
      }))
      .filter((customer) => customer.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);
    return { data };
  }

  private async ensurePinAccess(id: string, user: AuthUser) {
    const pin = await this.prisma.mapPin.findFirst({ where: { id, ...pinScope(user) } });
    if (!pin) throw new ForbiddenException('Pin fora do seu escopo.');
    if (user.role === 'VENDEDOR' && pin.createdById !== user.id) {
      throw new ForbiddenException('Vendedor so edita pins criados por ele.');
    }
  }
}
