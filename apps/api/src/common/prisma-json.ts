import { Prisma } from '@op/database';

export type PrismaJsonInput = Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput;

export function toPrismaJson(value: unknown): PrismaJsonInput {
  if (value === null || value === undefined) return Prisma.JsonNull;
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export function optionalPrismaJson(value: unknown): PrismaJsonInput | undefined {
  if (value === undefined) return undefined;
  return toPrismaJson(value);
}
