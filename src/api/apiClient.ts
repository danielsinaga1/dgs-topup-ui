const BASE = (import.meta.env.VITE_API_URL ?? 'http://localhost:8006').replace(/\/$/, '');

export interface BackendResponse<T = unknown> {
  status: 'SUCCESS' | 'ERROR';
  httpStatus?: string;
  message?: string;
  errorMessage?: string;
  errorCode?: string;
  data?: T;
  countData?: number;
  totalPage?: number;
  page?: number;
}

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers as HeadersInit);

  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${BASE}${path}`, { ...init, headers, credentials: 'include', signal: AbortSignal.timeout(20000) })
    .catch(() => { throw new Error('Layanan tidak dapat dihubungi. Coba lagi sebentar.'); });

  if (res.status === 401 && !path.startsWith('/api/v1/auth/')) {
    window.dispatchEvent(new Event('dgs:session-ended'));
  }
  if (res.status === 429) throw new Error('Terlalu banyak percobaan. Tunggu sebentar dan coba lagi.');
  if (res.status >= 500) throw new Error('Layanan sedang bermasalah. Silakan coba lagi.');

  const body: BackendResponse<T> = await res.json().catch(() => ({} as BackendResponse<T>));

  if (!res.ok || body.status === 'ERROR') {
    throw new Error(body.errorMessage ?? body.message ?? `HTTP ${res.status}`);
  }

  return body.data as T;
}

export const api = {
  get:    <T>(path: string)                => req<T>(path),
  post:   <T>(path: string, body: unknown) => req<T>(path, {
    method: 'POST',
    body: body instanceof FormData ? body : JSON.stringify(body),
  }),
  put:    <T>(path: string, body: unknown) => req<T>(path, {
    method: 'PUT',
    body: body instanceof FormData ? body : JSON.stringify(body),
  }),
  patch:  <T>(path: string, body: unknown) => req<T>(path, {
    method: 'PATCH',
    body: body instanceof FormData ? body : JSON.stringify(body),
  }),
  delete: <T>(path: string) => req<T>(path, { method: 'DELETE' }),
};
