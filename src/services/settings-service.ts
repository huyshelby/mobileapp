import { apiClient } from '@/lib/api-client';
import { Settings } from '@/types';

export const settingsService = {
  async getSettings(): Promise<Settings> {
    const response = await apiClient.get<Settings>('/api/admin/settings');
    return response.data;
  },

  async updateSettings(settings: Partial<Settings>): Promise<Settings> {
    const response = await apiClient.put<Settings>('/api/admin/settings', settings);
    return response.data;
  }
}; 