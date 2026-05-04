// ============================================================
// useCatalog HOOK — typed state management
// ============================================================

import { useState, useEffect, useCallback } from 'react';
import type { Product, CreateProductInput, UpdateProductInput } from '../types.ts';
import { catalogApi } from '../api/catalog.api.ts';

const ORG_ID = 'ORG-001';

interface ActionResult {
  success: boolean;
  message?: string;
}

interface UseCatalogReturn {
  products: Product[];
  loading: boolean;
  saving: boolean;
  error: string | null;
  orgId: string;
  clearError: () => void;
  loadProducts: () => Promise<void>;
  createProduct: (data: CreateProductInput) => Promise<ActionResult>;
  updateProduct: (id: string, data: UpdateProductInput) => Promise<ActionResult>;
  deleteProduct: (id: string) => Promise<ActionResult>;
}

export function useCatalog(): UseCatalogReturn {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading]   = useState(false);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState<string | null>(null);

  const clearError = (): void => setError(null);

  const loadProducts = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const data = await catalogApi.list(ORG_ID);
      setProducts(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadProducts(); }, [loadProducts]);

  const createProduct = async (data: CreateProductInput): Promise<ActionResult> => {
    setSaving(true);
    setError(null);
    try {
      const created = await catalogApi.create(ORG_ID, data);
      setProducts(prev => [created, ...prev]);
      return { success: true };
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setSaving(false);
    }
  };

  const updateProduct = async (id: string, data: UpdateProductInput): Promise<ActionResult> => {
    setSaving(true);
    setError(null);
    try {
      const updated = await catalogApi.update(ORG_ID, id, data);
      setProducts(prev => prev.map(p => (p.id === id ? updated : p)));
      return { success: true };
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      return { success: false, message: msg };
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id: string): Promise<ActionResult> => {
    setError(null);
    try {
      await catalogApi.delete(ORG_ID, id);
      setProducts(prev => prev.filter(p => p.id !== id));
      return { success: true };
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg);
      return { success: false, message: msg };
    }
  };

  return {
    products,
    loading,
    saving,
    error,
    orgId: ORG_ID,
    clearError,
    loadProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  };
}
