import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { getDashboard } from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { requireActiveSubscription } from '../middleware/subscription.middleware.js';
import { attachTenantSalonId } from '../middleware/tenant.middleware.js';

export const dashboardRouter = Router();

/**
 * Super Admin: auth + role only (cross-salon summary).
 * Owner/Receptionist: tenant + active subscription.
 */
function salonDashboardGuards(req: Request, res: Response, next: NextFunction): void {
  if (req.user?.role === 'SUPER_ADMIN') {
    next();
    return;
  }
  attachTenantSalonId(req, res, (err?: unknown) => {
    if (err) {
      next(err);
      return;
    }
    void requireActiveSubscription(req, res, next);
  });
}

dashboardRouter.get(
  '/',
  authenticate,
  requireRole('SUPER_ADMIN', 'SALON_OWNER', 'RECEPTIONIST'),
  salonDashboardGuards,
  getDashboard,
);
