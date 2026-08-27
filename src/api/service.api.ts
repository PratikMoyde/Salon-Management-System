import { asList, getApi } from '@/api/http';
import type { Service } from '@/types/service.types';

/**
 * GET /services
 * Roles: SALON_OWNER, RECEPTIONIST. Flat array.
 */
export async function listServicesApi(): Promise<Service[]> {
  return asList(await getApi<Service[]>('/services'));
}
