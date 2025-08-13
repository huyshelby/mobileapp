import { apiClient } from '@/lib/api-client';
import { StatsOverview } from '@/types';

export const statsService = {
  async getOverview(params: { from?: string; to?: string } = {}): Promise<StatsOverview> {
    const response = await apiClient.get<StatsOverview>('/api/admin/stats/overview', { params });
    return response.data;
  }
}; 