import { asList, getApi } from '@/api/http';
import type {
  SubscriptionHistory,
  SubscriptionStatusView,
} from '@/types/subscription.types';

/**
 * GET /subscription
 * Roles: SALON_OWNER. Not gated by active subscription (reachable when expired).
 */
export async function getSubscriptionStatusApi(): Promise<SubscriptionStatusView> {
  return getApi<SubscriptionStatusView>('/subscription');
}

/**
 * GET /subscription-history
 * Roles: SUPER_ADMIN. Optional `salonId` filter. Flat array.
 */
export async function listSubscriptionHistoryApi(
  salonId?: string,
): Promise<SubscriptionHistory[]> {
  const data = await getApi<SubscriptionHistory[]>(
    '/subscription-history',
    salonId ? { salonId } : undefined,
  );
  return asList(data);
}
