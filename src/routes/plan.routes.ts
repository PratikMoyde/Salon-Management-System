import { Router } from 'express';
import { z } from 'zod';
import { createPlan, listPlans, updatePlan } from '../controllers/plan.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const createPlanBody = z.object({
  name: z.string().min(1),
  price: z.number().nonnegative(),
  durationInDays: z.number().int().positive(),
  maxStaff: z.number().int().positive(),
  maxAppointments: z.number().int().positive(),
  description: z.string().optional(),
  features: z.array(z.string()).optional(),
});

const updatePlanBody = createPlanBody.partial().extend({
  isActive: z.boolean().optional(),
});

const idParams = z.object({
  id: z.string().min(1),
});

export const planRouter = Router();

planRouter.use(authenticate, requireRole('SUPER_ADMIN'));

planRouter.post('/', validate({ body: createPlanBody }), createPlan);
planRouter.get('/', listPlans);
planRouter.put('/:id', validate({ params: idParams, body: updatePlanBody }), updatePlan);
