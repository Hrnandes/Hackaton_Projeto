import { Injectable } from '@nestjs/common';
import type { AuthUser } from '@op/types';
import { AuditService } from '../../common/audit.service.js';
import { sellerScope } from '../../common/access-scope.js';
import { PrismaService } from '../../common/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(user: AuthUser, query: Record<string, string>) {
    const where = {
      ...sellerScope(user),
      ...(query.role ? { role: query.role as any } : {}),
      ...(query.status ? { status: query.status as any } : {}),
    };
    const users = await this.prisma.user.findMany({
      where,
      orderBy: { name: 'asc' },
      include: { sellerProfile: true },
    });
    return { data: users };
  }

  async create(data: any, user: AuthUser) {
    const created = await this.prisma.user.create({ data });
    await this.audit.log({ userId: user.id, action: 'USER_CREATED', entity: 'User', entityId: created.id, newValue: created });
    return { data: created };
  }

  async update(id: string, data: any, user: AuthUser) {
    const previous = await this.prisma.user.findUniqueOrThrow({ where: { id } });
    const updated = await this.prisma.user.update({ where: { id }, data });
    await this.audit.log({
      userId: user.id,
      action: 'USER_UPDATED',
      entity: 'User',
      entityId: id,
      oldValue: previous,
      newValue: updated,
    });
    return { data: updated };
  }

  async remove(id: string, user: AuthUser) {
    const previous = await this.prisma.user.findUniqueOrThrow({ where: { id } });
    const updated = await this.prisma.user.update({ where: { id }, data: { status: 'INACTIVE' } });
    await this.audit.log({
      userId: user.id,
      action: 'USER_DEACTIVATED',
      entity: 'User',
      entityId: id,
      oldValue: previous,
      newValue: updated,
    });
    return { data: updated };
  }
}
