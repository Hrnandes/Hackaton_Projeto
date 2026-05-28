const API_URL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3333';
const USE_LOCAL_FALLBACKS = process.env.OP_USE_LOCAL_FALLBACKS === 'true';

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      'x-user-email': process.env.DEV_USER_EMAIL ?? 'admin@op.local',
      ...(init?.headers ?? {}),
    },
  });
  if (!response.ok) {
    throw new Error(`API ${path} falhou: ${response.status}`);
  }
  return response.json();
}

export async function safeApi<T>(path: string, fallback: T): Promise<T> {
  if (USE_LOCAL_FALLBACKS) {
    return fallback;
  }

  try {
    return await api<T>(path);
  } catch {
    return fallback;
  }
}
