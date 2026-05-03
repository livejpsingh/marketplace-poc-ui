export interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  category: string;
  status: ProductStatus;
}

export type ProductStatus = 'DRAFT' | 'PUBLISHED' | 'INACTIVE';

export interface ProductResponse {
  id: string | number;
  name: string;
  description: string;
  price: number;
  category: string;
  status: ProductStatus;
  supplierEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProductRequest {
  name: string;
  description: string;
  price: number;
  category: string;
  status: ProductStatus;
}

export interface ProductListResponse {
  items: ProductResponse[];
  total?: number;
}
