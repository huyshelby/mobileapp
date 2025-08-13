import { apiClient } from '@/lib/api-client';
import { PaginatedResponse, User } from '@/types';

export const userService = {
  async getUsers(params: { 
    page?: number; 
    size?: number;
  } = {}): Promise<PaginatedResponse<User>> {
    const response = await apiClient.get<PaginatedResponse<User>>('/api/admin/users', { params });
    return response.data;
  },

  async getUser(id: number): Promise<User> {
    const response = await apiClient.get<User>(`/api/admin/users/${id}`);
    return response.data;
  },
}; 