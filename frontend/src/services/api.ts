import { APIResponse, ApiErrorResponse } from '../types';

const VITE_API_URL =
  (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000/api';

interface RequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
  params?: Record<string, unknown>;
  signal?: AbortSignal;
}

class ApiService {
  private baseURL: string;

  constructor() {
    this.baseURL = VITE_API_URL.endsWith('/')
      ? VITE_API_URL.slice(0, -1)
      : VITE_API_URL;
  }

  private getCachedData(url?: string): unknown {
    if (!url) return null;
    const cacheKey = `cache:${url}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  }

  private buildUrl(path: string, params?: Record<string, unknown>): string {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const url = new URL(`${this.baseURL}${cleanPath}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }
    return url.toString();
  }

  private async request<T>(
    path: string,
    options: RequestOptions = {},
  ): Promise<APIResponse<T>> {
    const fullUrl = this.buildUrl(path, options.params);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const cached = this.getCachedData(fullUrl);
      if (cached) {
        return {
          data: cached as T,
          success: true,
        };
      }
      return Promise.reject({
        message: 'You are offline. Please check your internet connection.',
        retryable: true,
      });
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Request-ID': crypto.randomUUID(),
      ...options.headers,
    };

    const controller = new AbortController();
    const abortFromCaller = () => controller.abort();
    if (options.signal?.aborted) {
      controller.abort();
    } else {
      options.signal?.addEventListener('abort', abortFromCaller, {
        once: true,
      });
    }
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(fullUrl, {
        method: options.method || 'GET',
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      options.signal?.removeEventListener('abort', abortFromCaller);

      if (response.status === 429) {
        const retryAfter = response.headers.get('retry-after') || '60';
        return Promise.reject({
          message: `Rate limit exceeded. Please try again in ${retryAfter} seconds.`,
          retryable: true,
          retryAfter: parseInt(retryAfter, 10),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        const errorData: ApiErrorResponse = data.error || {
          error: response.statusText,
          message: data.message || 'An unexpected error occurred',
          retryable: response.status !== 400 && response.status !== 404,
        };
        return Promise.reject(errorData);
      }

      return data as APIResponse<T>;
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      options.signal?.removeEventListener('abort', abortFromCaller);
      if (err instanceof DOMException && err.name === 'AbortError') {
        return Promise.reject({
          message: options.signal?.aborted
            ? 'Request was cancelled.'
            : 'Request timed out. Please try again.',
          retryable: true,
        });
      }
      return Promise.reject(err);
    }
  }

  async get<T>(
    url: string,
    params?: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<APIResponse<T>> {
    return this.request<T>(url, { method: 'GET', params, signal });
  }

  async post<T>(url: string, data?: unknown): Promise<APIResponse<T>> {
    return this.request<T>(url, { method: 'POST', body: data });
  }

  async put<T>(url: string, data?: unknown): Promise<APIResponse<T>> {
    return this.request<T>(url, { method: 'PUT', body: data });
  }

  async delete<T>(url: string): Promise<APIResponse<T>> {
    return this.request<T>(url, { method: 'DELETE' });
  }
}

/** Shared API client for requests to the backend. */
export const apiService = new ApiService();
export default apiService;
