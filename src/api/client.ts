import { getPublicApiBaseUrl } from '@/config/env';

export function getApiOrigin(): string | undefined {
  const base = getPublicApiBaseUrl();
  if (!base) return undefined;
  return base.replace(/\/$/, '');
}

export async function apiGetJson<T>(path: string): Promise<T> {
  const origin = getApiOrigin();
  if (!origin) {
    throw new Error('EXPO_PUBLIC_API_URL is not set');
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const res = await fetch(`${origin}${normalized}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function apiPostJson<TResponse, TPayload extends Record<string, unknown>>(
  path: string,
  payload: TPayload,
): Promise<TResponse> {
  const origin = getApiOrigin();
  if (!origin) {
    throw new Error('EXPO_PUBLIC_API_URL is not set');
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const res = await fetch(`${origin}${normalized}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof body?.message === 'string'
        ? body.message
        : Array.isArray(body?.message)
          ? body.message.join(', ')
          : `HTTP ${res.status}`;
    throw new Error(message);
  }
  return body as TResponse;
}

export async function apiGetJsonWithAuth<T>(path: string, token: string): Promise<T> {
  const origin = getApiOrigin();
  if (!origin) {
    throw new Error('EXPO_PUBLIC_API_URL is not set');
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const res = await fetch(`${origin}${normalized}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof body?.message === 'string'
        ? body.message
        : Array.isArray(body?.message)
          ? body.message.join(', ')
          : `HTTP ${res.status}`;
    throw new Error(message);
  }
  return body as T;
}

export async function apiPatchJsonWithAuth<TResponse, TPayload extends Record<string, unknown>>(
  path: string,
  payload: TPayload,
  token: string,
): Promise<TResponse> {
  const origin = getApiOrigin();
  if (!origin) {
    throw new Error('EXPO_PUBLIC_API_URL is not set');
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const res = await fetch(`${origin}${normalized}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof body?.message === 'string'
        ? body.message
        : Array.isArray(body?.message)
          ? body.message.join(', ')
          : `HTTP ${res.status}`;
    throw new Error(message);
  }
  return body as TResponse;
}
