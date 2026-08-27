import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/apiError.util.js';

/**
 * Derives tenant `salonId` from JWT (`req.user`) only — never from body/query/params.
 * Attaches `req.salonId` for controllers.
 */
export function attachTenantSalonId(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new ApiError('UNAUTHORIZED', 'Authentication required'));
    return;
  }

  if (!req.user.salonId) {
    next(new ApiError('FORBIDDEN', 'Salon context required'));
    return;
  }

  req.salonId = req.user.salonId;
  next();
}

/** @deprecated use attachTenantSalonId — kept as named export for docs */
export const requireSalonContext = attachTenantSalonId;

/**
 * Read tenant salonId from the authenticated user.
 * Throws if missing (salon-scoped routes only).
 */
export function getTenantSalonId(req: Request): string {
  if (req.salonId) return req.salonId;

  const salonId = req.user?.salonId;
  if (!salonId) {
    throw new ApiError('FORBIDDEN', 'Salon context required');
  }
  return salonId;
}
