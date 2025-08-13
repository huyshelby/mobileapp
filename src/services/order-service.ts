import { apiClient } from '@/lib/api-client';
import { Order, OrderStatus, PaginatedResponse } from '@/types';

export const orderService = {
  async getOrders(params: { 
    status?: OrderStatus; 
    page?: number; 
    size?: number;
  } = {}): Promise<PaginatedResponse<Order>> {
    const response = await apiClient.get<PaginatedResponse<Order>>('/api/admin/orders', { params });
    return response.data;
  },

  async getOrder(id: number): Promise<Order> {
    const response = await apiClient.get<Order>(`/api/admin/orders/${id}`);
    return response.data;
  },

  async updateOrderStatus(id: number, toStatus: OrderStatus): Promise<Order> {
    const response = await apiClient.post<Order>(`/api/admin/orders/${id}/transition`, { toStatus });
    return response.data;
  }
}; 