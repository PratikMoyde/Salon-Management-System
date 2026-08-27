import type { UserRole } from '@/types/auth.types';

export const USER_ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  SALON_OWNER: 'SALON_OWNER',
  RECEPTIONIST: 'RECEPTIONIST',
} as const satisfies Record<UserRole, UserRole>;

export const ALL_ROLES: UserRole[] = [
  USER_ROLES.SUPER_ADMIN,
  USER_ROLES.SALON_OWNER,
  USER_ROLES.RECEPTIONIST,
];

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  SALON_OWNER: 'Salon Owner',
  RECEPTIONIST: 'Receptionist',
};
