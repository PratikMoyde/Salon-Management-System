import type { Request, Response } from 'express';
import { UserModel } from '../models/User.js';
import { comparePassword } from '../utils/hash.util.js';
import { ApiError } from '../utils/apiError.util.js';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { asyncHandler } from '../utils/asyncHandler.util.js';
import { signToken } from '../utils/jwt.util.js';

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };

  const user = await UserModel.findOne({ email: email.toLowerCase() }).select(
    '+passwordHash name email role salonId isActive',
  );

  if (!user || !user.isActive) {
    throw new ApiError('UNAUTHORIZED', 'Invalid email or password');
  }

  const ok = await comparePassword(password, user.passwordHash);
  if (!ok) {
    throw new ApiError('UNAUTHORIZED', 'Invalid email or password');
  }

  const salonId = user.salonId ? user.salonId.toString() : null;
  const token = signToken({
    userId: user._id.toString(),
    role: user.role,
    salonId,
  });

  sendSuccess(res, {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      salonId,
    },
  });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError('UNAUTHORIZED', 'Authentication required');
  }

  const user = await UserModel.findById(req.user.userId).select('name email role salonId isActive');
  if (!user || !user.isActive) {
    throw new ApiError('UNAUTHORIZED', 'User not found or inactive');
  }

  sendSuccess(res, {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    salonId: user.salonId ? user.salonId.toString() : null,
  });
});
