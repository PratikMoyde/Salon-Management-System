import type { SubscriptionStatus } from '@/types/subscription.types';

export const SUBSCRIPTION_STATUSES = {
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED',
  NONE: 'NONE',
} as const satisfies Record<SubscriptionStatus, SubscriptionStatus>;

export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  ACTIVE: 'Active',
  EXPIRED: 'Expired',
  NONE: 'None',
};
