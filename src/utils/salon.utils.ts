import type { Salon } from '@/types/salon.types';
import { planPrice } from '@/utils/plan.utils';

export function salonPlanLabel(salon: Salon): string {
  return salon.currentPlan?.name?.trim() || '—';
}

export function salonPlanPrice(salon: Salon): number | null {
  return planPrice(salon.currentPlan);
}
