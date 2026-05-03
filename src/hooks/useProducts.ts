import { useCallback, useEffect, useState, useRef } from 'react';
import type { ProductResponse } from '../types/products';
import { productsAPI } from '../api/products';

export function useProducts() {
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState<string>('');

  const debounceRef = useRef<number | undefined>(undefined);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productsAPI.getProducts();
      setProducts(data || []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  const search = useCallback(async (q: string) => {
    setLoading(true);
    setError(null);
    try {
      if (!q) {
        await loadAll();
        return;
      }
      const data = await productsAPI.searchProducts(q);
      setProducts(data || []);
    } catch (err: any) {
      setError(err?.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  }, [loadAll]);

  useEffect(() => {
    // Debounce search by 300ms
    window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      search(query.trim());
    }, 300);

    return () => {
      window.clearTimeout(debounceRef.current);
    };
  }, [query, search]);

  useEffect(() => {
    // initial load
    loadAll();
  }, [loadAll]);

  return {
    products,
    loading,
    error,
    query,
    setQuery,
    refresh: loadAll,
  } as const;
}

export default useProducts;
