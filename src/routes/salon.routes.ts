import { Router } from 'express';
import { z } from 'zod';
import { assignSalonSubscription, listSalons } from '../controllers/salon.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const idParams = z.object({ id: z.string().min(1) });

const subscriptionBody = z.object({
  planId: z.string().min(1),
  action: z.enum(['ASSIGN', 'RENEW', 'UPGRADE']).optional(),
  notes: z.string().optional(),
});

export const salonRouter = Router();

salonRouter.use(authenticate, requireRole('SUPER_ADMIN'));

salonRouter.get('/', listSalons);
salonRouter.post(
  '/:id/subscription',
  validate({ params: idParams, body: subscriptionBody }),
  assignSalonSubscription,
);
