import { Injectable } from '@nestjs/common';
import type { AuthUser } from '@op/types';
import { customerScope, orderScope, visitScope, pinScope } from '../../common/access-scope.js';
import { PrismaService } from '../../common/prisma.service.js';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(user: AuthUser) {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const [
      revenue,
      pendingOrders,
      deliveredOrders,
      activeCustomers,
      inactiveCustomers,
      lowStock,
      openWhatsApp,
    ] = await Promise.all([
      this.prisma.order.aggregate({
        where: { ...orderScope(user), status: 'DELIVERED', createdAt: { gte: monthStart } },
        _sum: { total: true },
        _avg: { total: true },
      }),
      this.prisma.order.count({ where: { ...orderScope(user), status: { in: ['SENT', 'APPROVED', 'SEPARATING'] } } }),
      this.prisma.order.count({ where: { ...orderScope(user), status: 'DELIVERED', createdAt: { gte: monthStart } } }),
      this.prisma.customer.count({ where: { ...customerScope(user), status: 'ACTIVE' } }),
      this.prisma.customer.count({ where: { ...customerScope(user), status: 'INACTIVE' } }),
      this.stockAlerts(),
      this.prisma.whatsAppConversation.count({ where: { status: { in: ['OPEN', 'WAITING_AGENT'] } } }),
    ]);
    return {
      data: {
        monthlyRevenue: Number(revenue._sum.total ?? 0),
        averageTicket: Number(revenue._avg.total ?? 0),
        pendingOrders,
        deliveredOrders,
        activeCustomers,
        inactiveCustomers,
        lowStockProducts: lowStock.data.length,
        openWhatsApp,
      },
    };
  }

  async salesBySeller(user: AuthUser, _query: Record<string, string>) {
    const orders = await this.prisma.order.groupBy({
      by: ['sellerId'],
      where: { ...orderScope(user), status: 'DELIVERED' },
      _sum: { total: true },
      _count: true,
      orderBy: { _sum: { total: 'desc' } },
    });
    const sellers = await this.prisma.user.findMany({ where: { id: { in: orders.map((order) => order.sellerId) } } });
    return {
      data: orders.map((order) => ({
        sellerId: order.sellerId,
        sellerName: sellers.find((seller) => seller.id === order.sellerId)?.name ?? 'Vendedor',
        total: Number(order._sum.total ?? 0),
        orders: order._count,
      })),
    };
  }

  async salesByProduct(user: AuthUser, _query: Record<string, string>) {
    const items = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      where: { order: { ...orderScope(user), status: 'DELIVERED' } },
      _sum: { quantity: true, total: true },
      orderBy: { _sum: { total: 'desc' } },
      take: 20,
    });
    const products = await this.prisma.product.findMany({ where: { id: { in: items.map((item) => item.productId) } } });
    return {
      data: items.map((item) => ({
        productId: item.productId,
        productName: products.find((product) => product.id === item.productId)?.name ?? 'Produto',
        quantity: item._sum.quantity ?? 0,
        total: Number(item._sum.total ?? 0),
      })),
    };
  }

  async salesByRegion(user: AuthUser, _query: Record<string, string>) {
    const orders = await this.prisma.order.findMany({
      where: { ...orderScope(user), status: 'DELIVERED' },
      include: { seller: true },
    });
    const map = new Map<string, { total: number; orders: number }>();
    for (const order of orders) {
      const region = order.seller.region ?? 'Sem regiao';
      const current = map.get(region) ?? { total: 0, orders: 0 };
      current.total += Number(order.total);
      current.orders += 1;
      map.set(region, current);
    }
    return { data: Array.from(map, ([region, values]) => ({ region, ...values })) };
  }

  async inactiveCustomers(user: AuthUser) {
    const cutoff = new Date(Date.now() - 60 * 86_400_000);
    const data = await this.prisma.customer.findMany({
      where: {
        ...customerScope(user),
        OR: [
          { orders: { none: { status: 'DELIVERED' } } },
          { orders: { none: { status: 'DELIVERED', createdAt: { gte: cutoff } } } },
        ],
      },
      include: { assignedSeller: true, orders: { orderBy: { createdAt: 'desc' }, take: 1 } },
      take: 100,
    });
    return { data };
  }

  async strategicCustomers(user: AuthUser) {
    const cutoff = new Date(Date.now() - 90 * 86_400_000);
    const customers = await this.prisma.customer.findMany({
      where: { ...customerScope(user), orders: { some: { status: 'DELIVERED', createdAt: { gte: cutoff } } } },
      include: { assignedSeller: true, orders: { where: { status: 'DELIVERED', createdAt: { gte: cutoff } } } },
    });
    return {
      data: customers
        .filter((customer) => customer.orders.length >= 3)
        .map((customer) => ({
          ...customer,
          totalPurchased: customer.orders.reduce((sum, order) => sum + Number(order.total), 0),
          orderCount: customer.orders.length,
        })),
    };
  }

  async stockAlerts() {
    const stocks = await this.prisma.stock.findMany({ include: { product: true, warehouse: true } });
    return {
      data: stocks
        .map((stock) => ({ ...stock, availableQuantity: stock.quantity - stock.reservedQuantity }))
        .filter((stock) => stock.availableQuantity <= stock.product.minimumStock),
    };
  }

  async mapSummary(user: AuthUser) {
    const [pins, customers, visits] = await Promise.all([
      this.prisma.mapPin.groupBy({ by: ['type'], where: pinScope(user), _count: true }),
      this.prisma.customer.count({ where: { ...customerScope(user), latitude: { not: null }, longitude: { not: null } } }),
      this.prisma.visit.count({ where: visitScope(user) }),
    ]);
    return { data: { pins, geocodedCustomers: customers, visits } };
  }
}
