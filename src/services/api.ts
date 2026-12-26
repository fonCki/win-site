export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  if (!API_BASE) throw new Error('The site service is not configured.');
  const timeout = AbortSignal.timeout(30000);
  const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
  const response = await fetch(`${API_BASE}${path}`, { ...init, signal });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const message = typeof error.error === 'string' ? error.error
      : typeof error.message === 'string' && response.status === 429 ? 'Too many requests. Try again in a moment.'
      : `Service unavailable (${response.status})`;
    throw new ApiError(message, response.status);
  }
  return response;
}
