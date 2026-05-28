import type { AuthUser } from '@op/types';
import type { Prisma } from '@op/database';

const denyById = { id: '__deny__' } as const;

function requiredRegion(user: AuthUser) {
  return user.region?.trim() || null;
}

export function customerScope(user: AuthUser): Prisma.CustomerWhereInput {
  if (user.role === 'ADMIN' || user.role === 'FINANCEIRO' || user.role === 'SUPORTE') return {};
  if (user.role === 'VENDEDOR') return { assignedSellerId: user.id };
  if (user.role === 'GESTOR') {
    const region = requiredRegion(user);
    return region ? { assignedSeller: { is: { region } } } : denyById;
  }
  return denyById;
}

export function sellerScope(user: AuthUser): Prisma.UserWhereInput {
  if (user.role === 'ADMIN') return {};
  if (user.role === 'GESTOR') {
    const region = requiredRegion(user);
    return region ? { role: 'VENDEDOR', region } : denyById;
  }
  if (user.role === 'VENDEDOR') return { id: user.id };
  return denyById;
}

export function orderScope(user: AuthUser): Prisma.OrderWhereInput {
  if (user.role === 'ADMIN' || user.role === 'FINANCEIRO') return {};
  if (user.role === 'VENDEDOR') return { sellerId: user.id };
  if (user.role === 'GESTOR') {
    const region = requiredRegion(user);
    return region ? { seller: { is: { region } } } : denyById;
  }
  return denyById;
}

export function visitScope(user: AuthUser): Prisma.VisitWhereInput {
  if (user.role === 'ADMIN') return {};
  if (user.role === 'VENDEDOR') return { sellerId: user.id };
  if (user.role === 'GESTOR') {
    const region = requiredRegion(user);
    return region ? { seller: { is: { region } } } : denyById;
  }
  return denyById;
}

export function routeScope(user: AuthUser): Prisma.RouteWhereInput {
  if (user.role === 'ADMIN') return {};
  if (user.role === 'VENDEDOR') return { sellerId: user.id };
  if (user.role === 'GESTOR') {
    const region = requiredRegion(user);
    return region ? { seller: { is: { region } } } : denyById;
  }
  return denyById;
}

export function pinScope(user: AuthUser): Prisma.MapPinWhereInput {
  if (user.role === 'ADMIN' || user.role === 'GESTOR' || user.role === 'SUPORTE') return {};
  if (user.role === 'VENDEDOR') {
    return { OR: [{ createdById: user.id }, { isPublic: true }] };
  }
  return { isPublic: true };
}
