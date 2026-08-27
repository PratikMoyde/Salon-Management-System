import { AppRoutes } from '@/routes/AppRoutes';
import { apiClient } from '@/api/client';
import { apiOk, installTenantGetMock, sampleDashboard, sampleSubscription } from '@/test/apiMocks';
import { makeAuthUser } from '@/test/authFixtures';
import { renderWithProviders } from '@/test/test-utils';
import { clearStoredToken } from '@/utils/storage.utils';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/api/client', () => {
  return {
    apiClient: {
      post: vi.fn(),
      get: vi.fn(),
      patch: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
  };
});

const mockedPost = vi.mocked(apiClient.post);
const mockedGet = vi.mocked(apiClient.get);

function axiosError(status: number, code: string, message: string) {
  return new axios.AxiosError(
    message,
    'ERR_BAD_REQUEST',
    undefined,
    undefined,
    {
      status,
      statusText: 'Error',
      headers: {},
      config: { headers: new axios.AxiosHeaders() },
      data: { success: false, error: code, message },
    },
  );
}

async function restoreAs(
  role: 'SALON_OWNER' | 'RECEPTIONIST' | 'SUPER_ADMIN',
  route: string,
) {
  const user = makeAuthUser(role);
  sessionStorage.setItem('salon_crm_auth_token', `${role}-token`);
  installTenantGetMock(mockedGet, { user });
  renderWithProviders(<AppRoutes />, { route });
  return user;
}

const sampleClient = {
  id: '507f1f77bcf86cd799439011',
  salonId: 'salon-1',
  name: 'Jane Doe',
  phone: '9000000001',
  email: 'jane@example.com',
  notes: '',
};

const sampleStaff = {
  id: '507f1f77bcf86cd799439012',
  salonId: 'salon-1',
  name: 'Sam Stylist',
  phone: '9000000003',
  email: 'sam@salon.test',
  specialties: ['Haircut'],
};

const sampleService = {
  id: '507f1f77bcf86cd799439013',
  salonId: 'salon-1',
  name: 'Haircut',
  durationMinutes: 30,
  price: 400,
};

function mockAppointmentLookups(user: ReturnType<typeof makeAuthUser>) {
  mockedGet.mockImplementation(async (url: unknown) => {
    const path = String(url);
    if (path.includes('/auth/me')) return apiOk(user);
    if (path.includes('/clients')) return apiOk([sampleClient]);
    if (path.includes('/staff')) return apiOk([sampleStaff]);
    if (path.includes('/services')) return apiOk([sampleService]);
    if (path.includes('/appointments')) return apiOk([]);
    if (path.includes('/dashboard')) return apiOk(sampleDashboard);
    if (path.includes('/attendance/today')) {
      return apiOk({ checkedIn: false, status: 'NOT_YET', attendance: null });
    }
    return apiOk([]);
  });
}

describe('Owner + receptionist CRM', () => {
  beforeEach(() => {
    clearStoredToken();
    mockedPost.mockReset();
    mockedGet.mockReset();
  });

  it('shows owner dashboard metrics, subscription, and attendance', async () => {
    await restoreAs('SALON_OWNER', '/dashboard');

    expect(
      await screen.findByRole('heading', { level: 2, name: /^dashboard$/i }),
    ).toBeInTheDocument();
    expect(await screen.findByText("Today's appointments")).toBeInTheDocument();
    expect(screen.getByText(String(sampleDashboard.todayAppointmentCount))).toBeInTheDocument();
    expect(screen.getByText('Subscription status')).toBeInTheDocument();
    expect(screen.getByLabelText(/status: active/i)).toBeInTheDocument();
    expect(screen.getByText('Subscription end date')).toBeInTheDocument();
    expect(screen.getByText('Attendance')).toBeInTheDocument();
  });

  it('shows receptionist dashboard without a subscription page link', async () => {
    await restoreAs('RECEPTIONIST', '/dashboard');

    expect(
      await screen.findByRole('heading', { level: 2, name: /^dashboard$/i }),
    ).toBeInTheDocument();
    expect(await screen.findByText("Today's appointments")).toBeInTheDocument();
    expect(screen.queryByText('Subscription status')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^subscription$/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^appointments$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^clients$/i })).toBeInTheDocument();
  });

  it('shows the appointments empty state and create dialog fields', async () => {
    const user = userEvent.setup();
    await restoreAs('SALON_OWNER', '/appointments');

    expect(await screen.findByText(/no appointments yet/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /create appointment/i }));

    expect(
      await screen.findByRole('heading', { name: /create appointment/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^client/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^service/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^staff/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^start time/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/^salon$/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^duration$/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^end time$/i)).not.toBeInTheDocument();
  });

  it('lists appointments with a status change control', async () => {
    const owner = makeAuthUser('SALON_OWNER');
    sessionStorage.setItem('salon_crm_auth_token', 'owner-token');
    mockedGet.mockImplementation(async (url: unknown) => {
      const path = String(url);
      if (path.includes('/auth/me')) return apiOk(owner);
      if (path.includes('/appointments')) {
        return apiOk([
          {
            id: 'apt-1',
            salonId: 'salon-1',
            client: { _id: 'client-1', name: 'Jane Doe' },
            staff: { _id: 'staff-1', name: 'Sam Stylist' },
            service: { _id: 'service-1', name: 'Haircut' },
            date: '2026-08-26',
            startTime: '09:00',
            endTime: '09:30',
            status: 'CONFIRMED',
            notes: '',
          },
        ]);
      }
      if (path.includes('/clients')) {
        return apiOk([{ ...sampleClient, id: 'client-1', name: 'Jane Doe' }]);
      }
      if (path.includes('/staff')) {
        return apiOk([{ ...sampleStaff, id: 'staff-1', name: 'Sam Stylist' }]);
      }
      if (path.includes('/services')) {
        return apiOk([{ ...sampleService, id: 'service-1', name: 'Haircut' }]);
      }
      return apiOk([]);
    });

    renderWithProviders(<AppRoutes />, { route: '/appointments' });

    expect(await screen.findByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('Haircut')).toBeInTheDocument();
    expect(screen.getByText('Sam Stylist')).toBeInTheDocument();
    expect(screen.getByLabelText(/change status: confirmed/i)).toBeInTheDocument();
  });

  it('maps STAFF_CONFLICT when creating an appointment', async () => {
    const owner = makeAuthUser('SALON_OWNER');
    const user = userEvent.setup();
    sessionStorage.setItem('salon_crm_auth_token', 'owner-token');
    mockAppointmentLookups(owner);
    mockedPost.mockRejectedValueOnce(
      axiosError(
        409,
        'STAFF_CONFLICT',
        'Staff member already has an active appointment during this time.',
      ),
    );

    renderWithProviders(<AppRoutes />, { route: '/appointments' });
    await screen.findByText(/no appointments yet/i);
    await user.click(screen.getByRole('button', { name: /create appointment/i }));

    await user.click(screen.getByLabelText(/^client/i));
    await user.click(await screen.findByRole('option', { name: 'Jane Doe' }));
    await user.click(screen.getByLabelText(/^service/i));
    await user.click(await screen.findByRole('option', { name: 'Haircut' }));
    await user.click(screen.getByLabelText(/^staff/i));
    await user.click(await screen.findByRole('option', { name: 'Sam Stylist' }));
    await user.type(screen.getByLabelText(/^date/i), '2026-08-26');
    await user.type(screen.getByLabelText(/^start time/i), '10:00');
    await user.click(screen.getByRole('button', { name: /^create$/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /already booked during this time/i,
    );
    expect(mockedPost).toHaveBeenCalledWith(
      '/appointments',
      expect.objectContaining({
        client: sampleClient.id,
        service: sampleService.id,
        staff: sampleStaff.id,
        date: '2026-08-26',
        startTime: '10:00',
      }),
    );
    expect(mockedPost.mock.calls[0]?.[1]).not.toHaveProperty('salonId');
    expect(mockedPost.mock.calls[0]?.[1]).not.toHaveProperty('duration');
    expect(mockedPost.mock.calls[0]?.[1]).not.toHaveProperty('endTime');
  });

  it('maps SUBSCRIPTION_EXPIRED, PLAN_LIMIT_REACHED, and VALIDATION_ERROR', async () => {
    const owner = makeAuthUser('SALON_OWNER');
    const user = userEvent.setup();
    sessionStorage.setItem('salon_crm_auth_token', 'owner-token');
    mockAppointmentLookups(owner);

    mockedPost
      .mockRejectedValueOnce(axiosError(403, 'SUBSCRIPTION_EXPIRED', 'Expired'))
      .mockRejectedValueOnce(axiosError(403, 'PLAN_LIMIT_REACHED', 'Limit'))
      .mockRejectedValueOnce(
        axiosError(400, 'VALIDATION_ERROR', 'startTime must be HH:mm'),
      );

    renderWithProviders(<AppRoutes />, { route: '/appointments' });
    await screen.findByText(/no appointments yet/i);
    await user.click(screen.getByRole('button', { name: /create appointment/i }));

    await user.click(screen.getByLabelText(/^client/i));
    await user.click(await screen.findByRole('option', { name: 'Jane Doe' }));
    await user.click(screen.getByLabelText(/^service/i));
    await user.click(await screen.findByRole('option', { name: 'Haircut' }));
    await user.click(screen.getByLabelText(/^staff/i));
    await user.click(await screen.findByRole('option', { name: 'Sam Stylist' }));
    await user.type(screen.getByLabelText(/^date/i), '2026-08-26');
    await user.type(screen.getByLabelText(/^start time/i), '10:00');

    await user.click(screen.getByRole('button', { name: /^create$/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /subscription has expired/i,
    );

    await user.click(screen.getByRole('button', { name: /^create$/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /plan limit has been reached/i,
    );

    await user.click(screen.getByRole('button', { name: /^create$/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /startTime must be HH:mm/i,
    );
  });

  it('shows clients list, empty, and error states', async () => {
    const owner = makeAuthUser('SALON_OWNER');
    sessionStorage.setItem('salon_crm_auth_token', 'owner-token');
    mockedGet.mockImplementation(async (url: unknown) => {
      const path = String(url);
      if (path.includes('/auth/me')) return apiOk(owner);
      if (path.includes('/clients')) {
        return apiOk([
          {
            id: 'c1',
            salonId: 'salon-1',
            name: 'Priya',
            phone: '9876543210',
            email: 'priya@example.com',
            notes: '',
          },
        ]);
      }
      return apiOk([]);
    });

    renderWithProviders(<AppRoutes />, { route: '/clients' });
    expect(await screen.findByText('Priya')).toBeInTheDocument();
    expect(screen.getByText('9876543210')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create client/i })).toBeInTheDocument();
  });

  it('shows a clients error state with retry', async () => {
    const owner = makeAuthUser('SALON_OWNER');
    sessionStorage.setItem('salon_crm_auth_token', 'owner-token');
    mockedGet.mockImplementation(async (url: unknown) => {
      const path = String(url);
      if (path.includes('/auth/me')) return apiOk(owner);
      if (path.includes('/clients')) {
        return Promise.reject(axiosError(500, 'INTERNAL_ERROR', 'Boom'));
      }
      return apiOk([]);
    });

    renderWithProviders(<AppRoutes />, { route: '/clients' });
    expect(
      await screen.findByRole('heading', { name: /something went wrong/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('lets a receptionist create a client', async () => {
    const reception = makeAuthUser('RECEPTIONIST');
    const user = userEvent.setup();
    sessionStorage.setItem('salon_crm_auth_token', 'reception-token');
    installTenantGetMock(mockedGet, { user: reception });
    mockedPost.mockResolvedValueOnce(
      apiOk({
        id: 'c2',
        salonId: 'salon-1',
        name: 'New Client',
        phone: '9000000099',
        email: '',
        notes: '',
      }),
    );

    renderWithProviders(<AppRoutes />, { route: '/clients' });
    await screen.findByText(/no clients yet/i);
    await user.click(screen.getByRole('button', { name: /create client/i }));
    await user.type(screen.getByLabelText(/^name/i), 'New Client');
    await user.type(screen.getByLabelText(/^phone/i), '9000000099');
    await user.click(screen.getByRole('button', { name: /^create$/i }));

    await waitFor(() => {
      expect(mockedPost).toHaveBeenCalledWith(
        '/clients',
        expect.objectContaining({ name: 'New Client', phone: '9000000099' }),
      );
    });
    expect(mockedPost.mock.calls[0]?.[1]).not.toHaveProperty('salonId');
  });

  it('shows owner subscription plan, price, status, dates, and limits', async () => {
    await restoreAs('SALON_OWNER', '/subscription');

    expect(
      await screen.findByRole('heading', { level: 2, name: /^subscription$/i }),
    ).toBeInTheDocument();
    expect(await screen.findByText(sampleSubscription.currentPlan!.name)).toBeInTheDocument();
    expect(screen.getByLabelText(/status: active/i)).toBeInTheDocument();
    expect(screen.getByText(/\/ 30 days/i)).toBeInTheDocument();
    const details = screen.getByRole('table', { name: /subscription details/i });
    expect(within(details).getByText('Plan')).toBeInTheDocument();
    expect(within(details).getByText('Price')).toBeInTheDocument();
    expect(within(details).getByText('Start date')).toBeInTheDocument();
    expect(within(details).getByText('End date')).toBeInTheDocument();
    const limits = screen.getByRole('table', { name: /subscription limits/i });
    expect(within(limits).getByText('5')).toBeInTheDocument();
    expect(within(limits).getByText('100')).toBeInTheDocument();
  });

  it('shows an appointments error state', async () => {
    const owner = makeAuthUser('SALON_OWNER');
    sessionStorage.setItem('salon_crm_auth_token', 'owner-token');
    mockedGet.mockImplementation(async (url: unknown) => {
      const path = String(url);
      if (path.includes('/auth/me')) return apiOk(owner);
      if (path.includes('/appointments')) {
        return Promise.reject(axiosError(500, 'INTERNAL_ERROR', 'Boom'));
      }
      return apiOk([]);
    });

    renderWithProviders(<AppRoutes />, { route: '/appointments' });
    expect(
      await screen.findByRole('heading', { name: /something went wrong/i }),
    ).toBeInTheDocument();
  });

  it('shows required validation when creating an appointment', async () => {
    const user = userEvent.setup();
    await restoreAs('SALON_OWNER', '/appointments');
    await screen.findByText(/no appointments yet/i);
    await user.click(screen.getByRole('button', { name: /create appointment/i }));
    await user.click(screen.getByRole('button', { name: /^create$/i }));
    expect(await screen.findByText(/client is required/i)).toBeInTheDocument();
    expect(screen.getByText(/service is required/i)).toBeInTheDocument();
    expect(screen.getByText(/staff is required/i)).toBeInTheDocument();
    expect(screen.getByText(/date is required/i)).toBeInTheDocument();
    expect(screen.getByText(/start time is required/i)).toBeInTheDocument();
    expect(mockedPost).not.toHaveBeenCalled();
  });

  it('creates an appointment through POST /appointments', async () => {
    const owner = makeAuthUser('SALON_OWNER');
    const user = userEvent.setup();
    sessionStorage.setItem('salon_crm_auth_token', 'owner-token');
    mockAppointmentLookups(owner);
    mockedPost.mockResolvedValueOnce(
      apiOk({
        id: 'apt-new',
        salonId: 'salon-1',
        client: sampleClient.id,
        staff: sampleStaff.id,
        service: sampleService.id,
        date: '2026-08-26',
        startTime: '10:00',
        endTime: '10:30',
        status: 'PENDING',
        notes: '',
      }),
    );

    renderWithProviders(<AppRoutes />, { route: '/appointments' });
    await screen.findByText(/no appointments yet/i);
    await user.click(screen.getByRole('button', { name: /create appointment/i }));
    await user.click(screen.getByLabelText(/^client/i));
    await user.click(await screen.findByRole('option', { name: 'Jane Doe' }));
    await user.click(screen.getByLabelText(/^service/i));
    await user.click(await screen.findByRole('option', { name: 'Haircut' }));
    await user.click(screen.getByLabelText(/^staff/i));
    await user.click(await screen.findByRole('option', { name: 'Sam Stylist' }));
    await user.type(screen.getByLabelText(/^date/i), '2026-08-26');
    await user.type(screen.getByLabelText(/^start time/i), '10:00');
    await user.click(screen.getByRole('button', { name: /^create$/i }));

    await waitFor(() => {
      expect(mockedPost).toHaveBeenCalledWith(
        '/appointments',
        expect.objectContaining({
          client: sampleClient.id,
          service: sampleService.id,
          staff: sampleStaff.id,
          date: '2026-08-26',
          startTime: '10:00',
        }),
      );
    });
    expect(await screen.findByText(/appointment created/i)).toBeInTheDocument();
  });

  it('shows an appointments loading skeleton', async () => {
    const owner = makeAuthUser('SALON_OWNER');
    sessionStorage.setItem('salon_crm_auth_token', 'owner-token');
    let releaseAppointments: (() => void) | undefined;
    const gate = new Promise<void>((resolve) => {
      releaseAppointments = resolve;
    });
    mockedGet.mockImplementation(async (url: unknown) => {
      const path = String(url);
      if (path.includes('/auth/me')) return apiOk(owner);
      if (path.includes('/appointments')) {
        await gate;
        return apiOk([]);
      }
      return apiOk([]);
    });

    renderWithProviders(<AppRoutes />, { route: '/appointments' });
    expect(
      await screen.findByRole('status', { name: /loading appointments/i }),
    ).toBeInTheDocument();
    releaseAppointments?.();
    expect(await screen.findByText(/no appointments yet/i)).toBeInTheDocument();
  });

  it('shows the clients empty state', async () => {
    await restoreAs('SALON_OWNER', '/clients');
    expect(await screen.findByText(/no clients yet/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create client/i })).toBeInTheDocument();
  });

  it('shows an expired subscription status and warning', async () => {
    const owner = makeAuthUser('SALON_OWNER');
    sessionStorage.setItem('salon_crm_auth_token', 'owner-token');
    mockedGet.mockImplementation(async (url: unknown) => {
      const path = String(url);
      if (path.includes('/auth/me')) return apiOk(owner);
      if (path.includes('/subscription')) {
        return apiOk({
          ...sampleSubscription,
          subscriptionStatus: 'EXPIRED',
        });
      }
      return apiOk([]);
    });

    renderWithProviders(<AppRoutes />, { route: '/subscription' });
    expect(await screen.findByLabelText(/status: expired/i)).toBeInTheDocument();
    expect(
      screen.getByText(/subscription has expired. please contact the administrator/i),
    ).toBeInTheDocument();
  });

  it('shows a mapped 403 error on the clients page', async () => {
    const owner = makeAuthUser('SALON_OWNER');
    sessionStorage.setItem('salon_crm_auth_token', 'owner-token');
    mockedGet.mockImplementation(async (url: unknown) => {
      const path = String(url);
      if (path.includes('/auth/me')) return apiOk(owner);
      if (path.includes('/clients')) {
        return Promise.reject(axiosError(403, 'FORBIDDEN', 'Forbidden'));
      }
      return apiOk([]);
    });

    renderWithProviders(<AppRoutes />, { route: '/clients' });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /do not have permission/i,
    );
  });
});
