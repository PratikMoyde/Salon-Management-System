import { Router } from 'express';
import { z } from 'zod';
import { createStaff, listStaff } from '../controllers/staff.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { requireActiveSubscription } from '../middleware/subscription.middleware.js';
import { attachTenantSalonId } from '../middleware/tenant.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const createBody = z.object({
  name: z.string().min(1),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  specialties: z.array(z.string()).optional(),
});

export const staffRouter = Router();

staffRouter.use(authenticate, attachTenantSalonId, requireActiveSubscription);

staffRouter.get('/', requireRole('SALON_OWNER', 'RECEPTIONIST'), listStaff);
staffRouter.post('/', requireRole('SALON_OWNER'), validate({ body: createBody }), createStaff);
