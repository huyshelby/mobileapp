import { apiClient, setAuthTokens, clearAuthTokens } from '@/lib/api-client';
import { AuthResponse, LoginRequest } from '@/types';

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>('/api/auth/login', credentials);
    const { accessToken, refreshToken, user } = response.data;
    setAuthTokens(accessToken, refreshToken);
    return response.data;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/api/auth/logout');
    } catch (error) {
      // Ignore errors on logout
    } finally {
      clearAuthTokens();
    }
  },

  async refreshToken(refreshToken: string): Promise<string> {
    const response = await apiClient.post<{ accessToken: string }>('/api/auth/refresh', { refreshToken });
    return response.data.accessToken;
  }
}; 