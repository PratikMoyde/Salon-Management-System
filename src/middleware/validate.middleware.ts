import type { NextFunction, Request, Response } from 'express';
import { ZodError, type ZodType } from 'zod';
import { ApiError } from '../utils/apiError.util.js';

type RequestPart = 'body' | 'query' | 'params';

/**
 * Zod validation middleware.
 * Body is replaced with parsed output; query/params are validated in place
 * (Express query can be a read-only getter — we do not reassign it).
 */
export function validate(schemas: Partial<Record<RequestPart, ZodType>>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        schemas.query.parse(req.query);
      }
      if (schemas.params) {
        schemas.params.parse(req.params);
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(
          new ApiError('VALIDATION_ERROR', 'Request validation failed', err.flatten()),
        );
        return;
      }
      next(new ApiError('VALIDATION_ERROR', 'Request validation failed', err));
    }
  };
}
