import { useAuthStore } from './auth.store';

export type ApiErrorResponse = {
  code?: string;
  message?: string;
  details?: unknown;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';

// 获取 token 的辅助函数
function getAuthToken(): string | null {
  // 从 Zustand store 中获取 token
  const state = useAuthStore.getState();
  return state.accessToken;
}

export function buildQuery(params: Record<string, unknown>) {
  const usp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      // 后端（controller）目前接收的是逗号分隔字符串
      usp.set(key, value.join(','));
      continue;
    }
    usp.set(key, String(value));
  }
  const s = usp.toString();
  return s ? `?${s}` : '';
}

export async function apiFetchJson<T>(
  path: string,
  opts: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    query?: Record<string, unknown>;
    body?: unknown;
    token?: string | null;
  } = {},
): Promise<T> {
  const { method = 'GET', query, body, token } = opts;
  const url = `${API_BASE_URL}${path}${query ? buildQuery(query) : ''}`;

  // 优先使用传入的 token，如果没有则自动从 store 获取
  const authToken = token !== undefined ? token : getAuthToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let errJson: ApiErrorResponse | null = null;
    try {
      errJson = (await res.json()) as ApiErrorResponse;
    } catch {
      // ignore
    }
    throw new Error(errJson?.message || `Request failed: ${res.status}`);
  }

  return (await res.json()) as T;
}

export async function apiFetchBlob(
  path: string,
  opts: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    token?: string | null;
  } = {},
): Promise<{ blob: Blob; filename?: string }> {
  const { method = 'POST', body, token } = opts;
  const url = `${API_BASE_URL}${path}`;

  // 优先使用传入的 token，如果没有则自动从 store 获取
  const authToken = token !== undefined ? token : getAuthToken();

  const headers: Record<string, string> = {};

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`);
  }

  const blob = await res.blob();
  const cd = res.headers.get('content-disposition') || '';
  const match = cd.match(/filename\*?=(?:UTF-8'')?["']?([^;"']+)["']?/i);
  const filename = match?.[1] ? decodeURIComponent(match[1]) : undefined;
  return { blob, filename };
}
