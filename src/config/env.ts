import 'dotenv/config';
import { z } from 'zod';

/**
 * Supports JWT_EXPIRY (Task 1 name) and JWT_EXPIRES_IN (alias).
 */
const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    MONGODB_URI: z.string().min(1),
    JWT_SECRET: z.string().min(16),
    JWT_EXPIRY: z.string().optional(),
    JWT_EXPIRES_IN: z.string().optional(),
    BCRYPT_SALT_ROUNDS: z.coerce.number().int().positive().default(10),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900_000),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(200),

    /** Default salon geo / hours used by seed and as fallbacks */
    SALON_DEFAULT_LATITUDE: z.coerce.number().min(-90).max(90).default(19.076),
    SALON_DEFAULT_LONGITUDE: z.coerce.number().min(-180).max(180).default(72.8777),
    SALON_DEFAULT_ALLOWED_RADIUS: z.coerce.number().positive().default(200),
    SALON_DEFAULT_OPENING_HOUR: z
      .string()
      .regex(/^\d{2}:\d{2}$/)
      .default('09:00'),
    SALON_DEFAULT_CLOSING_HOUR: z
      .string()
      .regex(/^\d{2}:\d{2}$/)
      .default('20:00'),

    /**
     * Comma-separated browser origins allowed by CORS.
     * Never use `*` together with credentials.
     */
    CORS_ORIGIN: z
      .string()
      .default(
        'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://localhost:5175',
      ),
  })
  .transform((data) => {
    const jwtExpiry = data.JWT_EXPIRY ?? data.JWT_EXPIRES_IN ?? '7d';
    return {
      NODE_ENV: data.NODE_ENV,
      PORT: data.PORT,
      MONGODB_URI: data.MONGODB_URI,
      JWT_SECRET: data.JWT_SECRET,
      JWT_EXPIRY: jwtExpiry,
      BCRYPT_SALT_ROUNDS: data.BCRYPT_SALT_ROUNDS,
      RATE_LIMIT_WINDOW_MS: data.RATE_LIMIT_WINDOW_MS,
      RATE_LIMIT_MAX: data.RATE_LIMIT_MAX,
      SALON_DEFAULT_LATITUDE: data.SALON_DEFAULT_LATITUDE,
      SALON_DEFAULT_LONGITUDE: data.SALON_DEFAULT_LONGITUDE,
      SALON_DEFAULT_ALLOWED_RADIUS: data.SALON_DEFAULT_ALLOWED_RADIUS,
      SALON_DEFAULT_OPENING_HOUR: data.SALON_DEFAULT_OPENING_HOUR,
      SALON_DEFAULT_CLOSING_HOUR: data.SALON_DEFAULT_CLOSING_HOUR,
      CORS_ORIGIN: data.CORS_ORIGIN,
    };
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

export const salonDefaults = {
  latitude: env.SALON_DEFAULT_LATITUDE,
  longitude: env.SALON_DEFAULT_LONGITUDE,
  allowedRadius: env.SALON_DEFAULT_ALLOWED_RADIUS,
  openingHour: env.SALON_DEFAULT_OPENING_HOUR,
  closingHour: env.SALON_DEFAULT_CLOSING_HOUR,
} as const;
