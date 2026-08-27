import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../types/enums.js';
import { ApiError } from '../utils/apiError.util.js';

/**
 * Reusable RBAC guard. Must run after `authenticate`.
 */
export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError('UNAUTHORIZED', 'Authentication required'));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new ApiError('FORBIDDEN', 'You do not have permission to perform this action'));
      return;
    }

    next();
  };
}

/** Alias matching master-prompt naming */
export const requireRoles = requireRole;
