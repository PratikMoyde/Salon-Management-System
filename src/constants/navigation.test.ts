import { getNavItemsForRole } from '@/constants/navigation';
import { USER_ROLES } from '@/constants/roles';
import { describe, expect, it } from 'vitest';

describe('getNavItemsForRole', () => {
  it('returns no items when role is missing', () => {
    expect(getNavItemsForRole(null)).toEqual([]);
    expect(getNavItemsForRole(undefined)).toEqual([]);
  });

  it('limits receptionist navigation', () => {
    const paths = getNavItemsForRole(USER_ROLES.RECEPTIONIST).map((i) => i.path);
    expect(paths).toEqual(['/dashboard', '/appointments', '/clients']);
  });

  it('includes subscription for salon owner', () => {
    const paths = getNavItemsForRole(USER_ROLES.SALON_OWNER).map((i) => i.path);
    expect(paths).toContain('/subscription');
    expect(paths).not.toContain('/admin/plans');
  });

  it('includes admin sections for super admin', () => {
    const paths = getNavItemsForRole(USER_ROLES.SUPER_ADMIN).map((i) => i.path);
    expect(paths).toEqual([
      '/dashboard',
      '/admin/plans',
      '/admin/salons',
      '/admin/subscription-history',
    ]);
  });
});
