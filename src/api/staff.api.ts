import { asList, getApi, postApi } from '@/api/http';
import type { CreateStaffRequest, Staff } from '@/types/staff.types';

/**
 * GET /staff
 * Roles: SALON_OWNER, RECEPTIONIST. Flat array.
 */
export async function listStaffApi(): Promise<Staff[]> {
  return asList(await getApi<Staff[]>('/staff'));
}

/**
 * POST /staff
 * Roles: SALON_OWNER. No staff-management UI yet (seed-only in the web panel).
 */
export async function createStaffApi(body: CreateStaffRequest): Promise<Staff> {
  return postApi<Staff, CreateStaffRequest>('/staff', body);
}
