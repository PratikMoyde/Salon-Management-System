import type { NextFunction, Request, Response } from 'express';
import { assertActiveSubscription } from '../services/subscription.service.js';
import { ApiError } from '../utils/apiError.util.js';
import { asyncHandler } from '../utils/asyncHandler.util.js';
import { getTenantSalonId } from './tenant.middleware.js';

/**
 * Blocks salon-scoped gated actions when subscription is expired / missing.
 * Super Admin is not subject to salon subscription gates.
 */
export const requireActiveSubscription = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new ApiError('UNAUTHORIZED', 'Authentication required');
    }

    if (req.user.role === 'SUPER_ADMIN') {
      next();
      return;
    }

    const salonId = getTenantSalonId(req);
    await assertActiveSubscription(salonId);
    next();
  },
);
