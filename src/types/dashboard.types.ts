import type { PlanSummary } from '@/types/plan.types';
import type { SubscriptionStatus } from '@/types/subscription.types';

export interface DashboardAttendance {
  status: 'CHECKED_IN' | 'NOT_YET' | 'NOT_APPLICABLE';
  checkedIn?: boolean;
  checkInAt?: string;
  distance?: number;
  staffId?: string | null;
  message?: string;
}

export interface DashboardSalonSummary {
  id: string;
  name: string;
  subscriptionStatus: SubscriptionStatus;
}

export interface TenantDashboardData {
  role: 'SALON_OWNER' | 'RECEPTIONIST';
  scope: 'salon';
  salonId: string;
  todayAppointmentCount: number;
  subscription: {
    status: SubscriptionStatus;
    subscriptionStartDate: string | null;
    subscriptionEndDate: string | null;
    currentPlan: PlanSummary | null;
  };
  attendance: DashboardAttendance;
}

export interface AdminDashboardData {
  role: 'SUPER_ADMIN';
  scope: 'cross-salon';
  todayAppointmentCount: number;
  salons: DashboardSalonSummary[];
  attendance: DashboardAttendance;
}

export type DashboardData = TenantDashboardData | AdminDashboardData;

export function isAdminDashboard(data: DashboardData): data is AdminDashboardData {
  return data.role === 'SUPER_ADMIN';
}
