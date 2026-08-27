import type { AuthUser, UserRole } from '@/types/auth.types';

export function makeAuthUser(
  role: UserRole,
  overrides: Partial<AuthUser> = {},
): AuthUser {
  const defaults: Record<UserRole, AuthUser> = {
    SUPER_ADMIN: {
      id: 'admin-1',
      name: 'Platform Admin',
      email: 'superadmin@salon.test',
      role: 'SUPER_ADMIN',
      salonId: null,
    },
    SALON_OWNER: {
      id: 'owner-1',
      name: 'Ann Owner',
      email: 'owner@salon.test',
      role: 'SALON_OWNER',
      salonId: 'salon-1',
    },
    RECEPTIONIST: {
      id: 'reception-1',
      name: 'Front Desk',
      email: 'receptionist@salon.test',
      role: 'RECEPTIONIST',
      salonId: 'salon-1',
    },
  };

  return { ...defaults[role], ...overrides };
}
