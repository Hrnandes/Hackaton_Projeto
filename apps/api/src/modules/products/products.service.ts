import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: Record<string, string>) {
    const products = await this.prisma.product.findMany({
      where: {
        ...(query.category ? { category: query.category } : {}),
        ...(query.active ? { active: query.active === 'true' } : {}),
      },
      include: { stocks: { include: { warehouse: true } } },
      orderBy: { name: 'asc' },
    });
    return { data: products };
  }

  async create(data: any) {
    const product = await this.prisma.product.create({ data });
    return { data: product };
  }

  async update(id: string, data: any) {
    const product = await this.prisma.product.update({ where: { id }, data });
    return { data: product };
  }

  async remove(id: string) {
    const product = await this.prisma.product.update({ where: { id }, data: { active: false } });
    return { data: product };
  }
}
