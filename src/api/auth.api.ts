import { apiClient } from '@/api/client';
import type { ApiResponse } from '@/types/api.types';
import type { AuthUser, LoginRequest, LoginResponseData } from '@/types/auth.types';
import { parseAuthUser } from '@/utils/auth.utils';

export interface LoginResult {
  user: AuthUser;
  token: string;
}

/**
 * POST /auth/login
 * Public. Returns AuthUser + JWT (no field renaming).
 */
export async function loginApi(credentials: LoginRequest): Promise<LoginResult> {
  const response = await apiClient.post<ApiResponse<LoginResponseData>>(
    '/auth/login',
    credentials,
  );

  const payload = response.data.data;
  if (!payload?.token || !payload.user) {
    throw new Error('Login response was missing token or user.');
  }

  return {
    token: payload.token,
    user: parseAuthUser(payload.user),
  };
}

/**
 * GET /auth/me
 * Authenticated. `data` is the user object (not nested under `user`).
 */
export async function getCurrentUserApi(): Promise<AuthUser> {
  const response = await apiClient.get<ApiResponse<AuthUser>>('/auth/me');
  return parseAuthUser(response.data.data);
}
