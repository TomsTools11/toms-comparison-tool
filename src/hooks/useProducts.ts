import { useState, useEffect, useCallback } from 'react';
import type { ComparisonItem } from '../types/comparison';
import { fetchProducts, replaceAllProducts, deleteProduct as deleteProductService } from '../services/productService';

interface UseProductsReturn {
  products: ComparisonItem[];
  loading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  replaceAll: (items: ComparisonItem[]) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
}

/**
 * Custom hook for managing products from Supabase
 */
export function useProducts(): UseProductsReturn {
  const [products, setProducts] = useState<ComparisonItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch products');
      setError(error);
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const replaceAll = useCallback(async (items: ComparisonItem[]) => {
    setLoading(true);
    setError(null);

    try {
      const savedItems = await replaceAllProducts(items);
      setProducts(savedItems);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to save products');
      setError(error);
      throw error; // Re-throw so caller knows it failed
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    try {
      await deleteProductService(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to delete product');
      setError(error);
      throw error;
    }
  }, []);

  // Fetch products on mount
  useEffect(() => {
    refresh();
  }, [refresh]);

  return {
    products,
    loading,
    error,
    refresh,
    replaceAll,
    deleteProduct,
  };
}
