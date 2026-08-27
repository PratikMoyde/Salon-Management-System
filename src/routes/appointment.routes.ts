import { Router } from 'express';
import { z } from 'zod';
import {
  createAppointmentHandler,
  listAppointmentsHandler,
  updateAppointmentStatusHandler,
} from '../controllers/appointment.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { requireActiveSubscription } from '../middleware/subscription.middleware.js';
import { attachTenantSalonId } from '../middleware/tenant.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { APPOINTMENT_STATUSES, TIME_HH_MM_REGEX } from '../types/enums.js';

const createBody = z
  .object({
    client: z.string().min(1),
    service: z.string().min(1),
    staff: z.string().min(1),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
    startTime: z.string().regex(TIME_HH_MM_REGEX, 'startTime must be HH:mm'),
    notes: z.string().optional(),
  })
  .strict();

const listQuery = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  status: z.enum(APPOINTMENT_STATUSES).optional(),
});

const statusBody = z.object({
  status: z.enum(APPOINTMENT_STATUSES),
});

const idParams = z.object({ id: z.string().min(1) });

export const appointmentRouter = Router();

appointmentRouter.use(
  authenticate,
  requireRole('SALON_OWNER', 'RECEPTIONIST'),
  attachTenantSalonId,
  requireActiveSubscription,
);

appointmentRouter.post('/', validate({ body: createBody }), createAppointmentHandler);
appointmentRouter.get('/', validate({ query: listQuery }), listAppointmentsHandler);
appointmentRouter.patch(
  '/:id/status',
  validate({ params: idParams, body: statusBody }),
  updateAppointmentStatusHandler,
);
