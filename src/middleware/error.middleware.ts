import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/apiError.util.js';
import { env } from '../config/env.js';

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError('NOT_FOUND', 'Route not found'));
}

function logError(err: unknown): void {
  if (err instanceof ApiError) {
    // Never log request bodies (may contain passwords) — code + message only
    console.error(`[api] ${err.error}: ${err.message}`);
    return;
  }

  if (err instanceof Error) {
    console.error('[api] unexpected:', err.message);
    if (env.NODE_ENV !== 'production' && err.stack) {
      console.error(err.stack);
    }
    return;
  }

  console.error('[api] unexpected:', err);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ApiError) {
    if (err.error === 'INTERNAL_ERROR' || err.statusCode >= 500) {
      logError(err);
    }

    res.status(err.statusCode).json({
      success: false,
      error: err.error,
      message: err.message,
      ...(err.details !== undefined && env.NODE_ENV !== 'production'
        ? { details: err.details }
        : {}),
    });
    return;
  }

  logError(err);

  res.status(500).json({
    success: false,
    error: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred',
  });
}
