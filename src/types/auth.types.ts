export type UserRole = 'SUPER_ADMIN' | 'SALON_OWNER' | 'RECEPTIONIST';

/**
 * Session user — matches POST /auth/login `data.user` and GET /auth/me `data`.
 */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  salonId: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponseData {
  token: string;
  user: AuthUser;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
}
