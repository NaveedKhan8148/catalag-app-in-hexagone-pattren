// ============================================================
// CATALOG API CLIENT — typed fetch wrapper
// All HTTP calls live here. Components never call fetch() directly.
// ============================================================

import type { Product, CreateProductInput, UpdateProductInput } from '../types.ts';

const BASE = '/organizations';

class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });

  const data = await res.json().catch(() => ({})) as { message?: string; error?: string };

  if (!res.ok) {
    throw new ApiRequestError(
      data.message ?? 'Request failed',
      data.error ?? 'UNKNOWN',
      res.status,
    );
  }

  return data as T;
}

export const catalogApi = {
  list: (orgId: string): Promise<Product[]> =>
    request<Product[]>(`${BASE}/${orgId}/catalogs`),

  getById: (orgId: string, id: string): Promise<Product> =>
    request<Product>(`${BASE}/${orgId}/catalogs/${id}`),

  create: (orgId: string, body: CreateProductInput): Promise<Product> =>
    request<Product>(`${BASE}/${orgId}/catalogs`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  update: (orgId: string, id: string, body: UpdateProductInput): Promise<Product> =>
    request<Product>(`${BASE}/${orgId}/catalogs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  delete: (orgId: string, id: string): Promise<void> =>
    request<void>(`${BASE}/${orgId}/catalogs/${id}`, { method: 'DELETE' }),
};
