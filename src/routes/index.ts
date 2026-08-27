import { Router } from 'express';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { appointmentRouter } from './appointment.routes.js';
import { attendanceRouter } from './attendance.routes.js';
import { authRouter } from './auth.routes.js';
import { clientRouter } from './client.routes.js';
import { dashboardRouter } from './dashboard.routes.js';
import { planRouter } from './plan.routes.js';
import { salonRouter } from './salon.routes.js';
import { serviceRouter } from './service.routes.js';
import { staffRouter } from './staff.routes.js';
import {
  subscriptionHistoryRouter,
  subscriptionRouter,
} from './subscription.routes.js';

/**
 * Domain API router. Mounted at `/` and `/api` so Task paths like
 * `POST /auth/login` and `POST /api/auth/login` both work.
 */
export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  sendSuccess(res, {
    status: 'ok',
    service: 'salon-crm-backend',
    timestamp: new Date().toISOString(),
  });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/plans', planRouter);
apiRouter.use('/salons', salonRouter);
apiRouter.use('/subscription', subscriptionRouter);
apiRouter.use('/subscription-history', subscriptionHistoryRouter);
apiRouter.use('/clients', clientRouter);
apiRouter.use('/staff', staffRouter);
apiRouter.use('/services', serviceRouter);
apiRouter.use('/appointments', appointmentRouter);
apiRouter.use('/attendance', attendanceRouter);
apiRouter.use('/dashboard', dashboardRouter);
