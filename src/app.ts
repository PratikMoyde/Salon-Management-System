import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmetExport from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/error.middleware.js';
import { apiRouter } from './routes/index.js';
import { sendSuccess } from './utils/apiResponse.util.js';

/** Unwrap CJS `module.exports.default` when Vercel typechecks helmet as a namespace. */
function interopDefault<T>(mod: T): InteropDefault<T> {
  if (typeof mod === 'function') {
    return mod as InteropDefault<T>;
  }
  if (mod && typeof mod === 'object' && 'default' in mod) {
    return (mod as { default: InteropDefault<T> }).default;
  }
  return mod as InteropDefault<T>;
}

type InteropDefault<T> = T extends { default: infer D } ? D : T;

const helmet = interopDefault(helmetExport);

export function createApp() {
  const app = express();

  app.use(
    helmet({
      // API is consumed cross-origin by the Vite web app.
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  const allowedOrigins = env.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        // Non-browser clients (curl, server-to-server) send no Origin.
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      // JWT is sent via Authorization header (not cookies). Explicit origins
      // still allow credentialed requests if a cookie is added later.
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    }),
  );

  app.use(express.json({ limit: '1mb' }));

  if (env.NODE_ENV !== 'test') {
    // Method/path/status only — never logs bodies, passwords, or Authorization headers
    app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
    app.use(
      rateLimit({
        windowMs: env.RATE_LIMIT_WINDOW_MS,
        max: env.RATE_LIMIT_MAX,
        standardHeaders: true,
        legacyHeaders: false,
        message: {
          success: false,
          error: 'FORBIDDEN',
          message: 'Too many requests, please try again later',
        },
      }),
    );
  }

  app.get('/health', (_req, res) => {
    sendSuccess(res, {
      status: 'ok',
      service: 'salon-crm-backend',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/', (_req, res) => {
    sendSuccess(res, {
      health: '/health',
      authLogin: '/auth/login',
      docs: 'See README.md and docs/',
    }, 200, 'Salon CRM Backend');
  });

  app.use(apiRouter);
  app.use('/api', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
