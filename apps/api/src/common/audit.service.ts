import { Injectable } from '@nestjs/common';
import type { Prisma } from '@op/database';
import { optionalPrismaJson } from './prisma-json.js';
import { PrismaService } from './prisma.service.js';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(input: {
    userId?: string | null;
    action: string;
    entity: string;
    entityId: string;
    oldValue?: unknown;
    newValue?: unknown;
  }) {
    const data: Prisma.AuditLogUncheckedCreateInput = {
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
    };
    if (input.userId !== undefined) data.userId = input.userId;
    const oldValue = optionalPrismaJson(input.oldValue);
    const newValue = optionalPrismaJson(input.newValue);
    if (oldValue !== undefined) data.oldValue = oldValue;
    if (newValue !== undefined) data.newValue = newValue;

    await this.prisma.auditLog.create({
      data,
    });
  }
}
