import type { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import { SubscriptionHistoryModel } from '../models/SubscriptionHistory.js';
import { getTenantSalonId } from '../middleware/tenant.middleware.js';
import { getSalonSubscriptionView } from '../services/subscription.service.js';
import { ApiError } from '../utils/apiError.util.js';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { asyncHandler, assertAuthenticated } from '../utils/asyncHandler.util.js';

export const getOwnSubscription = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const salonId = getTenantSalonId(req);
  const view = await getSalonSubscriptionView(salonId);
  sendSuccess(res, view);
});

export const listSubscriptionHistory = asyncHandler(async (req: Request, res: Response) => {
  const salonFilter = typeof req.query.salonId === 'string' ? req.query.salonId : undefined;

  if (salonFilter && !isValidObjectId(salonFilter)) {
    throw new ApiError('VALIDATION_ERROR', 'Invalid salonId filter');
  }

  const filter = salonFilter ? { salonId: salonFilter } : {};
  const rows = await SubscriptionHistoryModel.find(filter)
    .populate('planId', 'name price')
    .populate('performedBy', 'name email')
    .sort({ createdAt: -1 })
    .limit(200);

  sendSuccess(
    res,
    rows.map((row) => ({
      id: row._id.toString(),
      salonId: row.salonId.toString(),
      planId: row.planId,
      action: row.action,
      startDate: row.startDate,
      endDate: row.endDate,
      price: row.price,
      performedBy: row.performedBy,
      notes: row.notes,
      createdAt: row.createdAt,
    })),
  );
});
