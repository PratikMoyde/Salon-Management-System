import { Router } from 'express';
import { listServices } from '../controllers/service.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { requireActiveSubscription } from '../middleware/subscription.middleware.js';
import { attachTenantSalonId } from '../middleware/tenant.middleware.js';

export const serviceRouter = Router();

serviceRouter.get(
  '/',
  authenticate,
  requireRole('SALON_OWNER', 'RECEPTIONIST'),
  attachTenantSalonId,
  requireActiveSubscription,
  listServices,
);
