import { AppRoutes } from '@/routes/AppRoutes';
import { apiClient } from '@/api/client';
import { SESSION_EXPIRED_EVENT } from '@/constants/events';
import { makeAuthUser } from '@/test/authFixtures';
import { installTenantGetMock } from '@/test/apiMocks';
import { renderWithProviders } from '@/test/test-utils';
import { clearStoredToken } from '@/utils/storage.utils';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/api/client', () => {
  return {
    apiClient: {
      post: vi.fn(),
      get: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
  };
});

const mockedPost = vi.mocked(apiClient.post);
const mockedGet = vi.mocked(apiClient.get);

async function signIn(email: string): Promise<void> {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/email/i), email);
  await user.type(screen.getByLabelText(/password/i), 'password123');
  await user.click(screen.getByRole('button', { name: /^sign in$/i }));
}

describe('Authentication + RBAC', () => {
  beforeEach(() => {
    clearStoredToken();
    mockedPost.mockReset();
    mockedGet.mockReset();
    installTenantGetMock(mockedGet);
  });

  it('renders the login page for unauthenticated users', async () => {
    renderWithProviders(<AppRoutes />, { route: '/login' });
    expect(
      await screen.findByRole('heading', { name: /sign in/i }),
    ).toBeInTheDocument();
  });

  it('redirects unauthenticated users from protected routes to login', async () => {
    renderWithProviders(<AppRoutes />, { route: '/dashboard' });
    expect(
      await screen.findByRole('heading', { name: /sign in/i }),
    ).toBeInTheDocument();
  });

  it('logs in a salon owner and shows owner navigation', async () => {
    mockedPost.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          token: 'owner-token',
          user: makeAuthUser('SALON_OWNER'),
        },
      },
    });

    renderWithProviders(<AppRoutes />, { route: '/login' });
    await signIn('owner@saloncrm.com');

    expect(
      await screen.findByRole('heading', { level: 2, name: /^dashboard$/i }),
    ).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /^appointments$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^clients$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^subscription$/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^plans$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^salons$/i })).not.toBeInTheDocument();
    expect(screen.getByText('Ann Owner')).toBeInTheDocument();
    expect(screen.getByText('Salon Owner')).toBeInTheDocument();
  });

  it('shows super admin navigation after login', async () => {
    mockedPost.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          token: 'admin-token',
          user: makeAuthUser('SUPER_ADMIN'),
        },
      },
    });

    renderWithProviders(<AppRoutes />, { route: '/login' });
    await signIn('admin@saloncrm.com');

    await screen.findByRole('heading', { level: 2, name: /^dashboard$/i });

    expect(screen.getByRole('link', { name: /^plans$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^salons$/i })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /^subscription history$/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /^appointments$/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^clients$/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /^subscription$/i }),
    ).not.toBeInTheDocument();
  });

  it('shows receptionist navigation without admin or subscription links', async () => {
    mockedPost.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          token: 'reception-token',
          user: makeAuthUser('RECEPTIONIST'),
        },
      },
    });

    renderWithProviders(<AppRoutes />, { route: '/login' });
    await signIn('reception@saloncrm.com');

    await screen.findByRole('heading', { level: 2, name: /^dashboard$/i });

    expect(screen.getByRole('link', { name: /^appointments$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^clients$/i })).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /^subscription$/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^plans$/i })).not.toBeInTheDocument();
  });

  it('logs out and returns to the login page', async () => {
    const user = userEvent.setup();
    mockedPost.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          token: 'owner-token',
          user: makeAuthUser('SALON_OWNER'),
        },
      },
    });

    renderWithProviders(<AppRoutes />, { route: '/login' });
    await signIn('owner@saloncrm.com');
    await screen.findByRole('button', { name: /^log out$/i });

    await user.click(screen.getByRole('button', { name: /^log out$/i }));
    expect(await screen.findByRole('dialog', { name: /log out/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /yes, log out/i }));

    expect(
      await screen.findByRole('heading', { name: /sign in/i }),
    ).toBeInTheDocument();
    expect(sessionStorage.getItem('salon_crm_auth_token')).toBeNull();
  });

  it('keeps the session when logout is cancelled', async () => {
    const user = userEvent.setup();
    mockedPost.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          token: 'owner-token',
          user: makeAuthUser('SALON_OWNER'),
        },
      },
    });

    renderWithProviders(<AppRoutes />, { route: '/login' });
    await signIn('owner@saloncrm.com');
    await user.click(await screen.findByRole('button', { name: /^log out$/i }));
    await user.click(screen.getByRole('button', { name: /^cancel$/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(
      screen.getByRole('heading', { level: 2, name: /^dashboard$/i }),
    ).toBeInTheDocument();
    expect(sessionStorage.getItem('salon_crm_auth_token')).toBe('owner-token');
  });

  it('restores a session from sessionStorage via /auth/me', async () => {
    const user = makeAuthUser('SALON_OWNER');
    sessionStorage.setItem('salon_crm_auth_token', 'persisted-token');
    installTenantGetMock(mockedGet, { user });

    renderWithProviders(<AppRoutes />, { route: '/dashboard' });

    expect(
      await screen.findByRole('heading', { level: 2, name: /^dashboard$/i }),
    ).toBeInTheDocument();
    expect(mockedGet.mock.calls.some((call) => String(call[0]).includes('/auth/me'))).toBe(
      true,
    );
  });

  it('clears an invalid persisted session and shows login', async () => {
    sessionStorage.setItem('salon_crm_auth_token', 'expired-token');
    mockedGet.mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        status: 401,
        data: { success: false, error: 'UNAUTHORIZED', message: 'Unauthorized' },
      },
    });

    renderWithProviders(<AppRoutes />, { route: '/dashboard' });

    expect(
      await screen.findByRole('heading', { name: /sign in/i }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(sessionStorage.getItem('salon_crm_auth_token')).toBeNull();
    });
  });

  it('shows an error alert when login credentials are rejected', async () => {
    mockedPost.mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        status: 401,
        data: {
          success: false,
          error: 'UNAUTHORIZED',
          message: 'Invalid credentials',
        },
      },
      config: { url: '/auth/login' },
    });

    renderWithProviders(<AppRoutes />, { route: '/login' });
    await signIn('owner@saloncrm.com');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /invalid credentials|invalid email or password/i,
    );
  });

  it('blocks receptionist from the owner-only subscription page (UX gate)', async () => {
    sessionStorage.setItem('salon_crm_auth_token', 'reception-token');
    mockedGet.mockResolvedValue({
      data: {
        success: true,
        data: makeAuthUser('RECEPTIONIST'),
      },
    });

    renderWithProviders(<AppRoutes />, { route: '/subscription' });

    expect(
      await screen.findByRole('heading', { level: 2, name: /access denied/i }),
    ).toBeInTheDocument();
  });

  it('shows required validation on the login form', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppRoutes />, { route: '/login' });
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));
    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    expect(mockedPost).not.toHaveBeenCalled();
  });

  it('clears the session and shows a toast when a 401 event fires', async () => {
    mockedPost.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          token: 'owner-token',
          user: makeAuthUser('SALON_OWNER'),
        },
      },
    });

    renderWithProviders(<AppRoutes />, { route: '/login' });
    await signIn('owner@saloncrm.com');
    await screen.findByRole('heading', { level: 2, name: /^dashboard$/i });

    window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));

    expect(
      await screen.findByRole('heading', { name: /sign in/i }),
    ).toBeInTheDocument();
    expect(await screen.findByText(/session has expired/i)).toBeInTheDocument();
    expect(sessionStorage.getItem('salon_crm_auth_token')).toBeNull();
  });
});
