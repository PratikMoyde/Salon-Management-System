import { Router } from 'express';
import { z } from 'zod';
import { createClient, getClientById, listClients } from '../controllers/client.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { requireActiveSubscription } from '../middleware/subscription.middleware.js';
import { attachTenantSalonId } from '../middleware/tenant.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const createBody = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().email().optional().or(z.literal('')),
  notes: z.string().optional(),
});

const idParams = z.object({ id: z.string().min(1) });

export const clientRouter = Router();

clientRouter.use(
  authenticate,
  requireRole('SALON_OWNER', 'RECEPTIONIST'),
  attachTenantSalonId,
  requireActiveSubscription,
);

clientRouter.get('/', listClients);
clientRouter.post('/', validate({ body: createBody }), createClient);
clientRouter.get('/:id', validate({ params: idParams }), getClientById);
