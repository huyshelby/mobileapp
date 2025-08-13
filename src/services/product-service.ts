import { apiClient } from '@/lib/api-client';
import { 
  PaginatedResponse, 
  Product, 
  ProductCreateRequest, 
  ProductUpdateRequest,
  PublishRequest
} from '@/types';

export const productService = {
  async getProducts(params: { 
    query?: string; 
    page?: number; 
    size?: number;
    sort?: string;
    direction?: 'asc' | 'desc';
  } = {}): Promise<PaginatedResponse<Product>> {
    const response = await apiClient.get<PaginatedResponse<Product>>('/api/admin/products', { params });
    return response.data;
  },

  async getProduct(id: number): Promise<Product> {
    const response = await apiClient.get<Product>(`/api/admin/products/${id}`);
    return response.data;
  },

  async createProduct(product: ProductCreateRequest): Promise<Product> {
    const response = await apiClient.post<Product>('/api/admin/products', product);
    return response.data;
  },

  async updateProduct(id: number, product: ProductUpdateRequest): Promise<Product> {
    const response = await apiClient.put<Product>(`/api/admin/products/${id}`, product);
    return response.data;
  },

  async deleteProduct(id: number): Promise<void> {
    await apiClient.delete(`/api/admin/products/${id}`);
  },

  async publishProduct(id: number, published: boolean): Promise<Product> {
    const response = await apiClient.post<Product>(
      `/api/admin/products/${id}/publish`, 
      { published } as PublishRequest
    );
    return response.data;
  }
}; 