import { apiClient, notifySessionExpired } from '@/api/client';
import { SESSION_EXPIRED_EVENT } from '@/constants/events';
import { clearStoredToken, getStoredToken, setStoredToken } from '@/utils/storage.utils';
import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

describe('apiClient 401 interceptor', () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    clearStoredToken();
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
    clearStoredToken();
  });

  it('clears the token when notifySessionExpired runs', () => {
    setStoredToken('demo-token');
    const received: string[] = [];
    const listener = () => {
      received.push(SESSION_EXPIRED_EVENT);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, listener);
    notifySessionExpired();
    window.removeEventListener(SESSION_EXPIRED_EVENT, listener);
    expect(getStoredToken()).toBeNull();
    expect(received).toEqual([SESSION_EXPIRED_EVENT]);
  });

  it('emits session expiry on a non-login 401', async () => {
    setStoredToken('live-token');
    const received: string[] = [];
    const listener = () => {
      received.push('expired');
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, listener);

    apiClient.defaults.adapter = async (config: AxiosRequestConfig) => {
      const request = config as InternalAxiosRequestConfig;
      const error = new axios.AxiosError(
        'Unauthorized',
        'ERR_BAD_REQUEST',
        request,
        undefined,
        {
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config: request,
          data: { success: false, error: 'UNAUTHORIZED' },
        },
      );
      return Promise.reject(error);
    };

    await expect(apiClient.get('/appointments')).rejects.toBeTruthy();
    window.removeEventListener(SESSION_EXPIRED_EVENT, listener);
    expect(received).toEqual(['expired']);
    expect(getStoredToken()).toBeNull();
  });

  it('does not emit session expiry for a login 401', async () => {
    const received: string[] = [];
    const listener = () => {
      received.push('expired');
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, listener);

    apiClient.defaults.adapter = async (config: AxiosRequestConfig) => {
      const request = {
        ...config,
        url: '/auth/login',
      } as InternalAxiosRequestConfig;
      const error = new axios.AxiosError(
        'Unauthorized',
        'ERR_BAD_REQUEST',
        request,
        undefined,
        {
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config: request,
          data: { success: false, error: 'UNAUTHORIZED' },
        },
      );
      return Promise.reject(error);
    };

    await expect(
      apiClient.post('/auth/login', { email: 'a@b.com', password: 'x' }),
    ).rejects.toBeTruthy();
    window.removeEventListener(SESSION_EXPIRED_EVENT, listener);
    expect(received).toEqual([]);
  });
});
