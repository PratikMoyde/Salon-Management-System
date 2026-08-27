import type { AuthUser } from '@/types/auth.types';
import type { AdminDashboardData, TenantDashboardData } from '@/types/dashboard.types';
import type { SubscriptionStatusView } from '@/types/subscription.types';
import type { Mock } from 'vitest';

export function apiOk<T>(data: T) {
  return { data: { success: true, data } };
}

export const sampleDashboard: TenantDashboardData = {
  role: 'SALON_OWNER',
  scope: 'salon',
  salonId: 'salon-1',
  todayAppointmentCount: 3,
  subscription: {
    status: 'ACTIVE',
    subscriptionStartDate: '2026-08-01T00:00:00.000Z',
    subscriptionEndDate: '2026-09-01T00:00:00.000Z',
    currentPlan: {
      id: 'plan-1',
      name: 'Starter',
      price: 999,
      durationInDays: 30,
      maxStaff: 5,
      maxAppointments: 100,
    },
  },
  attendance: {
    status: 'NOT_YET',
    checkedIn: false,
    staffId: null,
  },
};

export const sampleAdminDashboard: AdminDashboardData = {
  role: 'SUPER_ADMIN',
  scope: 'cross-salon',
  todayAppointmentCount: 3,
  salons: [
    { id: 'salon-1', name: 'Glow Studio', subscriptionStatus: 'ACTIVE' },
  ],
  attendance: {
    status: 'NOT_APPLICABLE',
    message: 'Attendance is salon-staff scoped; not applicable for Super Admin',
  },
};

export const sampleSubscription: SubscriptionStatusView = {
  salonId: 'salon-1',
  salonName: 'Glow Studio',
  currentPlan: {
    id: 'plan-1',
    name: 'Starter',
    price: 999,
    durationInDays: 30,
    maxStaff: 5,
    maxAppointments: 100,
  },
  subscriptionStartDate: '2026-08-01T00:00:00.000Z',
  subscriptionEndDate: '2026-09-01T00:00:00.000Z',
  subscriptionStatus: 'ACTIVE',
};

export const sampleAttendanceToday = {
  checkedIn: true,
  status: 'CHECKED_IN' as const,
  attendance: {
    id: 'att-1',
    userId: 'owner-1',
    salonId: 'salon-1',
    latitude: 19.076,
    longitude: 72.8777,
    distance: 0,
    timestamp: '2026-08-26T03:45:00.000Z',
    status: 'CHECKED_IN',
  },
};

export function installTenantGetMock(
  getFn: Mock,
  options: { user?: AuthUser } = {},
): void {
  getFn.mockImplementation(async (url: unknown) => {
    const path = String(url);

    if (path.includes('/auth/me') && options.user) {
      return apiOk(options.user);
    }

    if (path.includes('/dashboard')) {
      if (options.user?.role === 'SUPER_ADMIN') {
        return apiOk(sampleAdminDashboard);
      }
      return apiOk(
        options.user?.role === 'RECEPTIONIST'
          ? { ...sampleDashboard, role: 'RECEPTIONIST' as const }
          : sampleDashboard,
      );
    }

    if (path.endsWith('/subscription') || path.includes('/subscription?')) {
      return apiOk(sampleSubscription);
    }

    if (path.includes('/attendance/today')) {
      return apiOk(sampleAttendanceToday);
    }

    if (
      path.includes('/appointments') ||
      path.includes('/clients') ||
      path.includes('/staff') ||
      path.includes('/services') ||
      path.includes('/plans') ||
      path.includes('/salons') ||
      path.includes('/subscription-history')
    ) {
      return apiOk([]);
    }

    return apiOk({});
  });
}
