import type { AuthUser } from '@op/types';

export function customerScope(user: AuthUser) {
  if (user.role === 'ADMIN' || user.role === 'FINANCEIRO' || user.role === 'SUPORTE') return {};
  if (user.role === 'VENDEDOR') return { assignedSellerId: user.id };
  if (user.role === 'GESTOR') return { assignedSeller: { region: user.region ?? undefined } };
  return { id: '__deny__' };
}

export function sellerScope(user: AuthUser) {
  if (user.role === 'ADMIN') return {};
  if (user.role === 'GESTOR') return { role: 'VENDEDOR' as const, region: user.region ?? undefined };
  if (user.role === 'VENDEDOR') return { id: user.id };
  return { id: '__deny__' };
}

export function orderScope(user: AuthUser) {
  if (user.role === 'ADMIN' || user.role === 'FINANCEIRO') return {};
  if (user.role === 'VENDEDOR') return { sellerId: user.id };
  if (user.role === 'GESTOR') return { seller: { region: user.region ?? undefined } };
  return { id: '__deny__' };
}

export function visitScope(user: AuthUser) {
  if (user.role === 'ADMIN') return {};
  if (user.role === 'VENDEDOR') return { sellerId: user.id };
  if (user.role === 'GESTOR') return { seller: { region: user.region ?? undefined } };
  return { id: '__deny__' };
}

export function pinScope(user: AuthUser) {
  if (user.role === 'ADMIN' || user.role === 'GESTOR' || user.role === 'SUPORTE') return {};
  if (user.role === 'VENDEDOR') {
    return { OR: [{ createdById: user.id }, { isPublic: true }] };
  }
  return { isPublic: true };
}
