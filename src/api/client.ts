import { env } from '@/config/env';
import { SESSION_EXPIRED_EVENT } from '@/constants/events';
import { clearStoredToken, getStoredToken } from '@/utils/storage.utils';
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

/**
 * Central Axios client for all backend REST calls.
 * Pages and feature modules must use this instance (or API modules built on it).
 */
export const apiClient = axios.create({
  baseURL: env.apiUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export function isAuthLoginRequest(config: InternalAxiosRequestConfig | undefined): boolean {
  const url = config?.url ?? '';
  return url.includes('/auth/login');
}

/** Clears the JWT and notifies AuthContext + ToastProvider. */
export function notifySessionExpired(): void {
  clearStoredToken();
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
  }
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && !isAuthLoginRequest(error.config)) {
      notifySessionExpired();
    }
    return Promise.reject(error);
  },
);
