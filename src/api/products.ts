import apiClient from './client';
import type { CreateProductRequest, ProductResponse, UpdateProductRequest } from '../types/products';

export const productsAPI = {
  getProducts: (): Promise<ProductResponse[]> => {
    return apiClient.get('/api/products').then((res) => res.data as ProductResponse[]);
  },

  searchProducts: (q: string): Promise<ProductResponse[]> => {
    return apiClient.get('/api/products/search', { params: { q } }).then((res) => res.data as ProductResponse[]);
  },
};

export const supplierProductsAPI = {
  getMyProducts: (): Promise<ProductResponse[]> => {
    return apiClient.get('/api/supplier/products').then((res) => res.data as ProductResponse[]);
  },

  createProduct: (payload: CreateProductRequest): Promise<ProductResponse> => {
    return apiClient.post('/api/supplier/products', payload).then((res) => res.data as ProductResponse);
  },

  updateProduct: (id: string | number, payload: UpdateProductRequest): Promise<ProductResponse> => {
    return apiClient.put(`/api/supplier/products/${id}`, payload).then((res) => res.data as ProductResponse);
  },
};

export default productsAPI;
