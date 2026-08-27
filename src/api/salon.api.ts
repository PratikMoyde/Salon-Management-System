import { asList, getApi, postApi } from '@/api/http';
import type { Salon } from '@/types/salon.types';
import type {
  ApplySubscriptionRequest,
  ApplySubscriptionResult,
} from '@/types/subscription.types';

/**
 * GET /salons
 * Roles: SUPER_ADMIN. Flat array.
 */
export async function listSalonsApi(): Promise<Salon[]> {
  return asList(await getApi<Salon[]>('/salons'));
}

/**
 * POST /salons/:id/subscription
 * Roles: SUPER_ADMIN.
 * Body: `{ planId, action?: ASSIGN | RENEW | UPGRADE }`
 */
export async function applySalonSubscriptionApi(
  salonId: string,
  body: ApplySubscriptionRequest,
): Promise<ApplySubscriptionResult> {
  return postApi<ApplySubscriptionResult, ApplySubscriptionRequest>(
    `/salons/${salonId}/subscription`,
    body,
  );
}
