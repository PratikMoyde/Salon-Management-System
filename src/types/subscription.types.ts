import type { Plan, PlanSummary } from '@/types/plan.types';

export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'NONE';

export type SubscriptionAction = 'ASSIGN' | 'RENEW' | 'UPGRADE';

export type SubscriptionPlanSummary = PlanSummary;

/** GET /subscription payload (salon owner). */
export interface SubscriptionStatusView {
  salonId: string;
  salonName: string;
  subscriptionStatus: SubscriptionStatus;
  subscriptionStartDate: string | null;
  subscriptionEndDate: string | null;
  currentPlan: SubscriptionPlanSummary | null;
}

export type PopulatedPlanRef =
  | string
  | Plan
  | {
      id?: string;
      _id?: string;
      name?: string;
      price?: number;
    };

export type PopulatedUserRef =
  | string
  | {
      id?: string;
      _id?: string;
      name?: string;
      email?: string;
    };

/** GET /subscription-history item. */
export interface SubscriptionHistory {
  id: string;
  salonId: string;
  planId: PopulatedPlanRef;
  action: SubscriptionAction | string;
  startDate: string;
  endDate: string;
  price: number;
  performedBy?: PopulatedUserRef;
  notes?: string;
  createdAt: string;
}

/** POST /salons/:id/subscription */
export interface ApplySubscriptionRequest {
  planId: string;
  action?: SubscriptionAction;
  notes?: string;
}

export interface ApplySubscriptionResult {
  salonId: string;
  planId: string;
  historyId: string;
  subscriptionStatus: SubscriptionStatus;
  subscriptionStartDate: string;
  subscriptionEndDate: string;
  currentPlan: PlanSummary;
}

/** Row shaped for the admin subscription-history table. */
export interface SubscriptionHistoryRow {
  id: string;
  salonName: string;
  planName: string;
  action: SubscriptionAction | string;
  startDate: string;
  endDate: string;
  price: number | null;
  createdAt: string;
}
