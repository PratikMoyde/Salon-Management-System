import { Router } from 'express';
import { z } from 'zod';
import { login, me } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const loginBody = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const authRouter = Router();

authRouter.post('/login', validate({ body: loginBody }), login);
authRouter.get('/me', authenticate, me);
