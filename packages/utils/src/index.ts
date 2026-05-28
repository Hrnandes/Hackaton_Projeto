import { z } from 'zod';
import type { Role } from '@op/types';

export const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatBRL(value: number | string) {
  return brlFormatter.format(Number(value));
}

export function onlyDigits(value: string) {
  return value.replace(/\D/g, '');
}

export function normalizePhone(value: string) {
  const digits = onlyDigits(value);
  if (digits.startsWith('55')) return digits;
  return `55${digits}`;
}

export function canAccess(required: Role[], userRole: Role) {
  return required.includes(userRole);
}

export function isPrivileged(role: Role) {
  return role === 'ADMIN' || role === 'GESTOR';
}

export function calculateOrderTotals(
  items: Array<{ quantity: number; unitPrice: number; discount?: number }>,
  orderDiscount = 0,
) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const itemDiscount = items.reduce((sum, item) => sum + Number(item.discount ?? 0), 0);
  const discount = itemDiscount + Number(orderDiscount);
  const total = Math.max(0, subtotal - discount);
  return { subtotal, discount, total };
}

export function assertDefined<T>(value: T | null | undefined, message: string): T {
  if (value === null || value === undefined) throw new Error(message);
  return value;
}

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export function toPagination(query: unknown) {
  const parsed = paginationSchema.parse(query);
  return {
    skip: (parsed.page - 1) * parsed.pageSize,
    take: parsed.pageSize,
    page: parsed.page,
    pageSize: parsed.pageSize,
  };
}
