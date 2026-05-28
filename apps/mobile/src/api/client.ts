import { useAuthStore } from '@/store/auth-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? process.env.API_URL ?? 'http://localhost:3333';

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const session = useAuthStore.getState().session;
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-user-email': session?.email ?? 'vendedor1@op.local',
      ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) throw new Error(`Falha API ${path}: ${response.status}`);
  return response.json();
}
