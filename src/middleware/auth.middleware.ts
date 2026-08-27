import type { NextFunction, Request, Response } from 'express';
import { UserModel } from '../models/User.js';
import type { AuthUser } from '../types/auth.types.js';
import { ApiError } from '../utils/apiError.util.js';
import { asyncHandler } from '../utils/asyncHandler.util.js';
import { verifyToken } from '../utils/jwt.util.js';

/**
 * Verifies Bearer JWT and attaches `req.user` ({ userId, role, salonId }).
 */
export const authenticate = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new ApiError('UNAUTHORIZED', 'Authentication required');
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    throw new ApiError('UNAUTHORIZED', 'Authentication required');
  }

  const payload = verifyToken(token);

  const user = await UserModel.findById(payload.userId).select('_id role salonId isActive');
  if (!user || !user.isActive) {
    throw new ApiError('UNAUTHORIZED', 'User not found or inactive');
  }

  if (user.role !== payload.role) {
    throw new ApiError('UNAUTHORIZED', 'Token role mismatch');
  }

  const authUser: AuthUser = {
    userId: user._id.toString(),
    role: user.role,
    salonId: user.salonId ? user.salonId.toString() : null,
  };

  req.user = authUser;
  next();
});
