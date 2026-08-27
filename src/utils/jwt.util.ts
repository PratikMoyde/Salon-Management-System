import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { UserRole } from '../types/enums.js';
import { ApiError } from './apiError.util.js';

export interface JwtPayload {
  userId: string;
  role: UserRole;
  salonId: string | null;
}

export function signToken(payload: JwtPayload): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRY as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyToken(token: string): JwtPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded !== 'object' || decoded === null) {
      throw new ApiError('UNAUTHORIZED', 'Invalid token');
    }

    const { userId, role, salonId } = decoded as Record<string, unknown>;

    if (typeof userId !== 'string' || typeof role !== 'string') {
      throw new ApiError('UNAUTHORIZED', 'Invalid token payload');
    }

    if (salonId !== null && typeof salonId !== 'string') {
      throw new ApiError('UNAUTHORIZED', 'Invalid token payload');
    }

    return {
      userId,
      role: role as UserRole,
      salonId: salonId ?? null,
    };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError('UNAUTHORIZED', 'Invalid or expired token');
  }
}
