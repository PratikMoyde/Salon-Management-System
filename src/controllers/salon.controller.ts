import type { Request, Response } from 'express';
import { SalonModel } from '../models/Salon.js';
import {
  assignOrRenewSubscription,
  deriveSubscriptionStatus,
} from '../services/subscription.service.js';
import type { SubscriptionHistoryAction } from '../types/enums.js';
import { ApiError } from '../utils/apiError.util.js';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { asyncHandler, assertAuthenticated } from '../utils/asyncHandler.util.js';

export const listSalons = asyncHandler(async (_req: Request, res: Response) => {
  const salons = await SalonModel.find()
    .populate('currentPlan', 'name price durationInDays maxStaff maxAppointments')
    .sort({ name: 1 });

  sendSuccess(
    res,
    salons.map((salon) => {
      const plan = salon.currentPlan as
        | {
            _id: { toString(): string };
            name: string;
            price: number;
            durationInDays: number;
            maxStaff: number;
            maxAppointments: number;
          }
        | null;

      return {
        id: salon._id.toString(),
        name: salon.name,
        address: salon.address,
        latitude: salon.latitude,
        longitude: salon.longitude,
        allowedRadius: salon.allowedRadius,
        openingHour: salon.openingHour,
        closingHour: salon.closingHour,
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
        isActive: salon.isActive,
      };
    }),
  );
});

export const assignSalonSubscription = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const id = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0];
  if (!id) {
    throw new ApiError('VALIDATION_ERROR', 'Salon id is required');
  }

  const { planId, action, notes } = req.body as {
    planId: string;
    action?: SubscriptionHistoryAction;
    notes?: string;
  };

  const result = await assignOrRenewSubscription({
    salonId: id,
    planId,
    performedBy: req.user.userId,
    action,
    notes,
  });

  sendSuccess(
    res,
    {
      salonId: result.salon._id.toString(),
      planId: result.plan._id.toString(),
      historyId: result.historyId,
      subscriptionStatus: result.salon.subscriptionStatus,
      subscriptionStartDate: result.salon.subscriptionStartDate,
      subscriptionEndDate: result.salon.subscriptionEndDate,
      currentPlan: {
        id: result.plan._id.toString(),
        name: result.plan.name,
        price: result.plan.price,
        durationInDays: result.plan.durationInDays,
        maxStaff: result.plan.maxStaff,
        maxAppointments: result.plan.maxAppointments,
      },
    },
    200,
    'Subscription updated',
  );
});
