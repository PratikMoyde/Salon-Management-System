import { Router } from 'express';
import { z } from 'zod';
import {
  getOwnSubscription,
  listSubscriptionHistory,
} from '../controllers/subscription.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { attachTenantSalonId } from '../middleware/tenant.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

/** Owner: GET /subscription */
export const subscriptionRouter = Router();

subscriptionRouter.get(
  '/',
  authenticate,
  requireRole('SALON_OWNER'),
  attachTenantSalonId,
  getOwnSubscription,
);

const historyQuery = z.object({
  salonId: z.string().min(1).optional(),
});

/** Super Admin: GET /subscription-history */
export const subscriptionHistoryRouter = Router();

subscriptionHistoryRouter.get(
  '/',
  authenticate,
  requireRole('SUPER_ADMIN'),
  validate({ query: historyQuery }),
  listSubscriptionHistory,
);
