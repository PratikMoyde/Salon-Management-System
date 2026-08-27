export type ErrorCode =
  | 'SUBSCRIPTION_EXPIRED'
  | 'PLAN_LIMIT_REACHED'
  | 'STAFF_CONFLICT'
  | 'OUT_OF_RANGE'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'INTERNAL_ERROR';

const statusByCode: Record<ErrorCode, number> = {
  SUBSCRIPTION_EXPIRED: 403,
  PLAN_LIMIT_REACHED: 403,
  STAFF_CONFLICT: 409,
  OUT_OF_RANGE: 403,
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
};

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly error: ErrorCode;
  public readonly details?: unknown;

  constructor(error: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.error = error;
    this.statusCode = statusByCode[error];
    this.details = details;
  }
}
