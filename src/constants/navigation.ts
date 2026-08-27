import type { UserRole } from '@/types/auth.types';
import { USER_ROLES } from '@/constants/roles';

export interface NavItem {
  label: string;
  path: string;
  roles: UserRole[];
}

/**
 * Role-aware navigation catalog.
 * Frontend filtering is UX-only; backend authorization remains authoritative.
 */
export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    roles: [
      USER_ROLES.SUPER_ADMIN,
      USER_ROLES.SALON_OWNER,
      USER_ROLES.RECEPTIONIST,
    ],
  },
  {
    label: 'Appointments',
    path: '/appointments',
    roles: [USER_ROLES.SALON_OWNER, USER_ROLES.RECEPTIONIST],
  },
  {
    label: 'Clients',
    path: '/clients',
    roles: [USER_ROLES.SALON_OWNER, USER_ROLES.RECEPTIONIST],
  },
  {
    label: 'Subscription',
    path: '/subscription',
    roles: [USER_ROLES.SALON_OWNER],
  },
  {
    label: 'Plans',
    path: '/admin/plans',
    roles: [USER_ROLES.SUPER_ADMIN],
  },
  {
    label: 'Salons',
    path: '/admin/salons',
    roles: [USER_ROLES.SUPER_ADMIN],
  },
  {
    label: 'Subscription History',
    path: '/admin/subscription-history',
    roles: [USER_ROLES.SUPER_ADMIN],
  },
];

export function getNavItemsForRole(role: UserRole | null | undefined): NavItem[] {
  if (!role) {
    return [];
  }
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}
