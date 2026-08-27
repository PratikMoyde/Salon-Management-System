import { getApi } from '@/api/http';
import type { DashboardData } from '@/types/dashboard.types';

/**
 * GET /dashboard
 * Roles: SUPER_ADMIN, SALON_OWNER, RECEPTIONIST.
 */
export async function getDashboardApi(): Promise<DashboardData> {
  return getApi<DashboardData>('/dashboard');
}
