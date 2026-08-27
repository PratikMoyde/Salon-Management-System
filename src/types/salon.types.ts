import type { PlanSummary } from '@/types/plan.types';
import type { SubscriptionStatus } from '@/types/subscription.types';

export type { SubscriptionStatus };

export interface Salon {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  allowedRadius: number;
  openingHour: string;
  closingHour: string;
  subscriptionStatus: SubscriptionStatus;
  subscriptionStartDate: string | null;
  subscriptionEndDate: string | null;
  currentPlan: PlanSummary | null;
  isActive: boolean;
}
