import { Router } from 'express';
import { z } from 'zod';
import {
  checkInHandler,
  todayAttendanceHandler,
} from '../controllers/attendance.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { attachTenantSalonId } from '../middleware/tenant.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const checkInBody = z
  .object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  })
  .strict();

export const attendanceRouter = Router();

attendanceRouter.use(
  authenticate,
  requireRole('SALON_OWNER', 'RECEPTIONIST'),
  attachTenantSalonId,
);

attendanceRouter.post('/check-in', validate({ body: checkInBody }), checkInHandler);
attendanceRouter.get('/today', todayAttendanceHandler);
