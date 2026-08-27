import { Types } from 'mongoose';
import { AppointmentModel } from '../models/Appointment.js';
import { PlanModel, type PlanDocument } from '../models/Plan.js';
import { SalonModel, type SalonDocument } from '../models/Salon.js';
import { StaffModel } from '../models/Staff.js';
import { SubscriptionHistoryModel } from '../models/SubscriptionHistory.js';
import {
  SUBSCRIPTION_EXPIRED_MESSAGE,
  type SubscriptionHistoryAction,
  type SubscriptionStatus,
} from '../types/enums.js';
import { ApiError } from '../utils/apiError.util.js';

export function deriveSubscriptionStatus(salon: {
  subscriptionEndDate?: Date | null;
}): SubscriptionStatus {
  if (!salon.subscriptionEndDate) {
    return 'NONE';
  }

  if (salon.subscriptionEndDate.getTime() < Date.now()) {
    return 'EXPIRED';
  }

  return 'ACTIVE';
}

export async function refreshSalonSubscriptionStatus(
  salonId: string | Types.ObjectId,
): Promise<SalonDocument> {
  const salon = await SalonModel.findById(salonId);
  if (!salon) {
    throw new ApiError('NOT_FOUND', 'Salon not found');
  }

  const status = deriveSubscriptionStatus(salon);
  if (salon.subscriptionStatus !== status) {
    salon.subscriptionStatus = status;
    await salon.save();
  }

  return salon;
}

export async function assertActiveSubscription(salonId: string): Promise<SalonDocument> {
  const salon = await refreshSalonSubscriptionStatus(salonId);

  if (deriveSubscriptionStatus(salon) !== 'ACTIVE') {
    throw new ApiError('SUBSCRIPTION_EXPIRED', SUBSCRIPTION_EXPIRED_MESSAGE);
  }

  return salon;
}

export async function assertStaffLimit(salonId: string): Promise<void> {
  const salon = await assertActiveSubscription(salonId);
  if (!salon.currentPlan) {
    throw new ApiError('SUBSCRIPTION_EXPIRED', SUBSCRIPTION_EXPIRED_MESSAGE);
  }

  const plan = await PlanModel.findById(salon.currentPlan);
  if (!plan) {
    throw new ApiError('NOT_FOUND', 'Current plan not found');
  }

  const staffCount = await StaffModel.countDocuments({ salonId, isActive: true });
  if (staffCount >= plan.maxStaff) {
    throw new ApiError(
      'PLAN_LIMIT_REACHED',
      `Staff limit reached for your plan (max ${plan.maxStaff})`,
    );
  }
}

export async function assertAppointmentLimit(salonId: string): Promise<void> {
  const salon = await assertActiveSubscription(salonId);
  if (!salon.currentPlan) {
    throw new ApiError('SUBSCRIPTION_EXPIRED', SUBSCRIPTION_EXPIRED_MESSAGE);
  }

  const plan = await PlanModel.findById(salon.currentPlan);
  if (!plan) {
    throw new ApiError('NOT_FOUND', 'Current plan not found');
  }

  /**
   * Billing period = current subscription window
   * [subscriptionStartDate, subscriptionEndDate].
   * Counts non-cancelled appointments whose calendar `date` falls in that window.
   */
  if (!salon.subscriptionStartDate || !salon.subscriptionEndDate) {
    throw new ApiError('SUBSCRIPTION_EXPIRED', SUBSCRIPTION_EXPIRED_MESSAGE);
  }

  const appointmentCount = await AppointmentModel.countDocuments({
    salonId,
    status: { $ne: 'CANCELLED' },
    date: {
      $gte: salon.subscriptionStartDate,
      $lte: salon.subscriptionEndDate,
    },
  });

  if (appointmentCount >= plan.maxAppointments) {
    throw new ApiError(
      'PLAN_LIMIT_REACHED',
      `Appointment limit reached for your plan (max ${plan.maxAppointments} in the current subscription period)`,
    );
  }
}

function resolveAction(
  salon: SalonDocument,
  newPlanId: Types.ObjectId,
  explicit?: SubscriptionHistoryAction,
): SubscriptionHistoryAction {
  if (explicit) return explicit;

  if (!salon.currentPlan || salon.subscriptionStatus === 'NONE') {
    return 'ASSIGN';
  }

  if (salon.currentPlan.toString() === newPlanId.toString()) {
    return 'RENEW';
  }

  return 'UPGRADE';
}

export async function assignOrRenewSubscription(params: {
  salonId: string;
  planId: string;
  performedBy: string;
  action?: SubscriptionHistoryAction;
  notes?: string;
}): Promise<{ salon: SalonDocument; plan: PlanDocument; historyId: string }> {
  const salon = await SalonModel.findById(params.salonId);
  if (!salon) {
    throw new ApiError('NOT_FOUND', 'Salon not found');
  }

  const plan = await PlanModel.findById(params.planId);
  if (!plan || !plan.isActive) {
    throw new ApiError('NOT_FOUND', 'Plan not found or inactive');
  }

  const action = resolveAction(salon, plan._id, params.action);
  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setUTCDate(endDate.getUTCDate() + plan.durationInDays);

  salon.currentPlan = plan._id;
  salon.subscriptionStartDate = startDate;
  salon.subscriptionEndDate = endDate;
  salon.subscriptionStatus = 'ACTIVE';
  await salon.save();

  const history = await SubscriptionHistoryModel.create({
    salonId: salon._id,
    planId: plan._id,
    action,
    startDate,
    endDate,
    price: plan.price,
    performedBy: params.performedBy,
    notes: params.notes ?? '',
  });

  return { salon, plan, historyId: history._id.toString() };
}

export async function getSalonSubscriptionView(salonId: string) {
  const salon = await refreshSalonSubscriptionStatus(salonId);
  const plan = salon.currentPlan
    ? await PlanModel.findById(salon.currentPlan).lean()
    : null;

  return {
    salonId: salon._id.toString(),
    salonName: salon.name,
    subscriptionStatus: deriveSubscriptionStatus(salon),
    subscriptionStartDate: salon.subscriptionStartDate,
    subscriptionEndDate: salon.subscriptionEndDate,
    currentPlan: plan
      ? {
          id: plan._id.toString(),
          name: plan.name,
          price: plan.price,
          durationInDays: plan.durationInDays,
          maxStaff: plan.maxStaff,
          maxAppointments: plan.maxAppointments,
        }
      : null,
  };
}
