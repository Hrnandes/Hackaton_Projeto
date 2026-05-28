export const roles = ['ADMIN', 'GESTOR', 'VENDEDOR', 'FINANCEIRO', 'SUPORTE'] as const;
export type Role = (typeof roles)[number];

export const orderStatuses = [
  'DRAFT',
  'SENT',
  'APPROVED',
  'SEPARATING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  region?: string | null;
};

export type ApiError = {
  message: string;
  code?: string;
  details?: unknown;
};

export type ApiResult<T> = {
  data: T;
  meta?: Record<string, unknown>;
};

export type HeatmapPoint = {
  latitude: number;
  longitude: number;
  weight: number;
};

export type MoneySummary = {
  subtotal: number;
  discount: number;
  total: number;
};

export type SyncQueueItem<TPayload = unknown> = {
  id: string;
  entity: 'customer' | 'order' | 'visit' | 'map_pin';
  action: 'create' | 'update' | 'delete';
  payload: TPayload;
  createdAt: string;
  attempts: number;
};
