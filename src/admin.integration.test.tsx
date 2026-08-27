import { AppRoutes } from '@/routes/AppRoutes';
import { apiClient } from '@/api/client';
import { apiOk, installTenantGetMock } from '@/test/apiMocks';
import { makeAuthUser } from '@/test/authFixtures';
import { renderWithProviders } from '@/test/test-utils';
import { clearStoredToken } from '@/utils/storage.utils';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/api/client', () => {
  return {
    apiClient: {
      post: vi.fn(),
      get: vi.fn(),
      put: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
  };
});

const mockedPost = vi.mocked(apiClient.post);
const mockedGet = vi.mocked(apiClient.get);
const mockedPut = vi.mocked(apiClient.put);

const samplePlan = {
  id: 'plan-1',
  name: 'Starter',
  description: 'Starter plan',
  price: 999,
  durationInDays: 30,
  maxStaff: 5,
  maxAppointments: 100,
  features: ['appointments'],
  isActive: true,
};

const sampleSalon = {
  id: 'salon-1',
  name: 'Demo Salon',
  address: '123 Fashion Street, Mumbai',
  latitude: 19.076,
  longitude: 72.8777,
  allowedRadius: 200,
  openingHour: '09:00',
  closingHour: '20:00',
  currentPlan: samplePlan,
  subscriptionStatus: 'ACTIVE',
  subscriptionStartDate: '2026-08-01T00:00:00.000Z',
  subscriptionEndDate: '2026-09-01T00:00:00.000Z',
  isActive: true,
};

const sampleHistory = {
  id: 'hist-1',
  salonId: 'salon-1',
  planId: { _id: 'plan-1', name: 'Starter', price: 999 },
  action: 'ASSIGN',
  startDate: '2026-08-01T00:00:00.000Z',
  endDate: '2026-09-01T00:00:00.000Z',
  price: 999,
  createdAt: '2026-08-01T01:00:00.000Z',
};

function installAdminGetMock() {
  mockedGet.mockImplementation(async (url: unknown) => {
    const path = String(url);
    if (path.includes('/auth/me')) {
      return apiOk(makeAuthUser('SUPER_ADMIN'));
    }
    if (path.includes('/plans')) {
      return apiOk([samplePlan]);
    }
    if (path.includes('/salons')) {
      return apiOk([sampleSalon]);
    }
    if (path.includes('/subscription-history')) {
      return apiOk([sampleHistory]);
    }
    if (path.includes('/dashboard')) {
      return apiOk({
        role: 'SUPER_ADMIN',
        scope: 'cross-salon',
        todayAppointmentCount: 0,
        salons: [{ id: 'salon-1', name: 'Demo Salon', subscriptionStatus: 'ACTIVE' }],
        attendance: { status: 'NOT_APPLICABLE' },
      });
    }
    return apiOk([]);
  });
}

async function restoreAdmin(route: string) {
  sessionStorage.setItem('salon_crm_auth_token', 'admin-token');
  installAdminGetMock();
  renderWithProviders(<AppRoutes />, { route });
}

describe('Super Admin', () => {
  beforeEach(() => {
    clearStoredToken();
    mockedPost.mockReset();
    mockedGet.mockReset();
    mockedPut.mockReset();
  });

  it('lists plans with create and edit actions', async () => {
    const user = userEvent.setup();
    await restoreAdmin('/admin/plans');

    expect(await screen.findByRole('heading', { level: 2, name: /^plans$/i })).toBeInTheDocument();
    expect(await screen.findByText('Starter')).toBeInTheDocument();
    expect(screen.getByText(/₹999/)).toBeInTheDocument();
    expect(screen.getByText('30 days')).toBeInTheDocument();
    expect(screen.getByLabelText(/status: active/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /create plan/i }));
    expect(await screen.findByRole('heading', { name: /create plan/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/^name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^price/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/duration in days/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/maximum staff/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/maximum appointments/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^cancel$/i }));
    await user.click(screen.getByRole('button', { name: /^edit$/i }));
    expect(await screen.findByRole('heading', { name: /edit plan/i })).toBeInTheDocument();
    expect(screen.getByDisplayValue('Starter')).toBeInTheDocument();
  });

  it('creates a plan via POST /plans with backend field names', async () => {
    const user = userEvent.setup();
    await restoreAdmin('/admin/plans');
    await screen.findByText('Starter');

    mockedPost.mockResolvedValueOnce(apiOk({ ...samplePlan, id: 'plan-2', name: 'Growth' }));

    await user.click(screen.getByRole('button', { name: /create plan/i }));
    await user.clear(screen.getByLabelText(/^name/i));
    await user.type(screen.getByLabelText(/^name/i), 'Growth');
    await user.clear(screen.getByLabelText(/^price/i));
    await user.type(screen.getByLabelText(/^price/i), '1499');
    await user.clear(screen.getByLabelText(/duration in days/i));
    await user.type(screen.getByLabelText(/duration in days/i), '30');
    await user.clear(screen.getByLabelText(/maximum staff/i));
    await user.type(screen.getByLabelText(/maximum staff/i), '10');
    await user.clear(screen.getByLabelText(/maximum appointments/i));
    await user.type(screen.getByLabelText(/maximum appointments/i), '500');
    await user.click(screen.getByRole('button', { name: /^create$/i }));

    await waitFor(() => {
      expect(mockedPost).toHaveBeenCalledWith(
        '/plans',
        expect.objectContaining({
          name: 'Growth',
          price: 1499,
          durationInDays: 30,
          maxStaff: 10,
          maxAppointments: 500,
        }),
      );
    });
    expect(mockedPost.mock.calls[0]?.[1]).not.toHaveProperty('slug');
    expect(mockedPost.mock.calls[0]?.[1]).not.toHaveProperty('priceMonthly');
  });

  it('lists salons and applies ASSIGN via POST /salons/:id/subscription', async () => {
    const user = userEvent.setup();
    await restoreAdmin('/admin/salons');

    expect(await screen.findByRole('heading', { level: 2, name: /^salons$/i })).toBeInTheDocument();
    expect(await screen.findByText('Demo Salon')).toBeInTheDocument();
    expect(screen.getByText('123 Fashion Street, Mumbai')).toBeInTheDocument();
    expect(screen.getByText('Starter')).toBeInTheDocument();
    expect(screen.getByLabelText(/status: active/i)).toBeInTheDocument();

    mockedPost.mockResolvedValueOnce(
      apiOk({
        salonId: 'salon-1',
        planId: 'plan-1',
        historyId: 'hist-2',
        subscriptionStartDate: '2026-08-26T00:00:00.000Z',
        subscriptionEndDate: '2026-09-25T00:00:00.000Z',
        subscriptionStatus: 'ACTIVE',
        currentPlan: {
          id: 'plan-1',
          name: 'Starter',
          price: 999,
          durationInDays: 30,
          maxStaff: 5,
          maxAppointments: 100,
        },
      }),
    );

    await user.click(screen.getByRole('button', { name: /manage subscription/i }));
    expect(await screen.findByRole('heading', { name: /manage subscription/i })).toBeInTheDocument();

    await user.click(screen.getByLabelText(/^plan/i));
    await user.click(await screen.findByRole('option', { name: /starter/i }));
    await user.click(screen.getByRole('button', { name: /^apply$/i }));

    await waitFor(() => {
      expect(mockedPost).toHaveBeenCalledWith('/salons/salon-1/subscription', {
        planId: 'plan-1',
        action: 'ASSIGN',
      });
    });
  });

  it('lists subscription history with action chips', async () => {
    await restoreAdmin('/admin/subscription-history');

    expect(
      await screen.findByRole('heading', { level: 2, name: /^subscription history$/i }),
    ).toBeInTheDocument();

    const table = await screen.findByRole('table', { name: /subscription history/i });
    expect(within(table).getByText('Demo Salon')).toBeInTheDocument();
    expect(within(table).getByText('Starter')).toBeInTheDocument();
    expect(within(table).getByLabelText(/status: assign/i)).toBeInTheDocument();
    expect(within(table).getByText(/₹999/)).toBeInTheDocument();
  });

  it('blocks owner from admin plans route', async () => {
    sessionStorage.setItem('salon_crm_auth_token', 'owner-token');
    installTenantGetMock(mockedGet, { user: makeAuthUser('SALON_OWNER') });
    renderWithProviders(<AppRoutes />, { route: '/admin/plans' });

    expect(await screen.findByRole('heading', { name: /access denied/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: /^plans$/i })).not.toBeInTheDocument();
  });

  it('blocks receptionist from admin salons route', async () => {
    sessionStorage.setItem('salon_crm_auth_token', 'reception-token');
    installTenantGetMock(mockedGet, { user: makeAuthUser('RECEPTIONIST') });
    renderWithProviders(<AppRoutes />, { route: '/admin/salons' });

    expect(await screen.findByRole('heading', { name: /access denied/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2, name: /^salons$/i })).not.toBeInTheDocument();
  });
});
