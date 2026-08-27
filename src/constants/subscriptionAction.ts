import type { SubscriptionAction } from '@/types/subscription.types';

export const SUBSCRIPTION_ACTIONS = {
  ASSIGN: 'ASSIGN',
  RENEW: 'RENEW',
  UPGRADE: 'UPGRADE',
} as const satisfies Record<SubscriptionAction, SubscriptionAction>;

export const SUBSCRIPTION_ACTION_LABELS: Record<SubscriptionAction, string> = {
  ASSIGN: 'Assign',
  RENEW: 'Renew',
  UPGRADE: 'Upgrade',
};

export const SUBSCRIPTION_ACTION_OPTIONS: SubscriptionAction[] = [
  SUBSCRIPTION_ACTIONS.ASSIGN,
  SUBSCRIPTION_ACTIONS.RENEW,
  SUBSCRIPTION_ACTIONS.UPGRADE,
];
