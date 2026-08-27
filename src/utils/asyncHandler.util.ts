import type { NextFunction, Request, Response } from 'express';
import { ApiError } from './apiError.util.js';

type AsyncRoute = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

export function asyncHandler(fn: AsyncRoute) {
  return (req: Request, res: Response, next: NextFunction): void => {
    void fn(req, res, next).catch(next);
  };
}

export function assertAuthenticated(req: Request): asserts req is Request & {
  user: NonNullable<Request['user']>;
} {
  if (!req.user) {
    throw new ApiError('UNAUTHORIZED', 'Authentication required');
  }
}
