import { useCallback, useEffect, useMemo, useState } from 'react';
import { supplierProductsAPI } from '../api/products';
import type { CreateProductRequest, ProductResponse, UpdateProductRequest } from '../types/products';

export function useSupplierProducts() {
  const [allProducts, setAllProducts] = useState<ProductResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState<string>('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await supplierProductsAPI.getMyProducts();
      setAllProducts(data || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load supplier products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const create = useCallback(async (payload: CreateProductRequest) => {
    setLoading(true);
    setError(null);
    try {
      const created = await supplierProductsAPI.createProduct(payload);
      await refresh();
      return created;
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to create product');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  const update = useCallback(async (id: string | number, payload: UpdateProductRequest) => {
    setLoading(true);
    setError(null);
    try {
      const updated = await supplierProductsAPI.updateProduct(id, payload);
      await refresh();
      return updated;
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to update product');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [refresh]);

  const products = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return allProducts;
    return allProducts.filter((product) =>
      `${product.name} ${product.description} ${product.category} ${product.status}`.toLowerCase().includes(text)
    );
  }, [allProducts, query]);

  return {
    products,
    loading,
    error,
    query,
    setQuery,
    create,
    update,
    refresh,
  } as const;
}

export default useSupplierProducts;
