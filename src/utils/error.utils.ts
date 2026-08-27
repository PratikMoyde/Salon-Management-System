import type { ApiError, ApiErrorPayload } from '@/types/api.types';
import axios from 'axios';

const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asApiErrorPayload(value: unknown): ApiErrorPayload | null {
  return isRecord(value) ? (value as ApiErrorPayload) : null;
}

export function extractErrorCode(payload: unknown): string | undefined {
  const data = asApiErrorPayload(payload);
  if (!data) return undefined;

  if (typeof data.code === 'string' && data.code.trim()) {
    return data.code;
  }

  if (typeof data.error === 'string' && data.error.trim()) {
    return data.error;
  }

  if (isRecord(data.error) && typeof data.error.code === 'string') {
    return data.error.code;
  }

  return undefined;
}

export function extractBackendMessage(payload: unknown): string | undefined {
  const data = asApiErrorPayload(payload);
  if (!data) return undefined;

  if (typeof data.message === 'string' && data.message.trim()) {
    return data.message;
  }

  if (isRecord(data.error) && typeof data.error.message === 'string') {
    return data.error.message;
  }

  return undefined;
}

export interface GetErrorMessageOptions {
  /** When true, a 401 is treated as invalid credentials (login form), not session expiry. */
  isLoginAttempt?: boolean;
}

/**
 * Maps HTTP / API errors to safe, user-facing messages.
 * Never exposes stack traces or raw Axios internals.
 */
export function getErrorMessage(
  error: unknown,
  options: GetErrorMessageOptions = {},
): string {
  if (!axios.isAxiosError(error)) {
    if (error instanceof Error && error.message) {
      return error.message;
    }
    return DEFAULT_MESSAGE;
  }

  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.';
    }
    return 'Unable to reach the server. Please check your connection and try again.';
  }

  const status = error.response.status;
  const payload = error.response.data;
  const code = extractErrorCode(payload);
  const backendMessage = extractBackendMessage(payload);

  if (status === 401) {
    if (options.isLoginAttempt) {
      return backendMessage ?? 'Invalid email or password.';
    }
    return 'Your session has expired. Please login again.';
  }

  if (code === 'SUBSCRIPTION_EXPIRED') {
    return 'Your subscription has expired. Please contact the administrator.';
  }

  if (code === 'PLAN_LIMIT_REACHED') {
    return 'Your current plan limit has been reached.';
  }

  if (code === 'STAFF_CONFLICT' || code === 'APPOINTMENT_CONFLICT') {
    return 'This staff member is already booked during this time.';
  }

  if (code === 'OUTSIDE_WORKING_HOURS') {
    return backendMessage ?? 'This time is outside salon working hours.';
  }

  if (code === 'OUT_OF_RANGE') {
    return backendMessage ?? "You are outside the salon's check-in radius.";
  }

  if (code === 'VALIDATION_ERROR') {
    return backendMessage ?? 'Please check your input and try again.';
  }

  if (status === 403) {
    return 'You do not have permission to perform this action.';
  }

  if (status === 409) {
    return backendMessage ?? 'This action conflicts with existing data.';
  }

  if (status === 400) {
    return backendMessage ?? 'Please check your input and try again.';
  }

  if (status === 404) {
    return 'The requested data was not found.';
  }

  if (status >= 500) {
    return DEFAULT_MESSAGE;
  }

  return backendMessage ?? DEFAULT_MESSAGE;
}

export function toApiError(
  error: unknown,
  options: GetErrorMessageOptions = {},
): ApiError {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data;
    return {
      status: error.response?.status ?? 0,
      message: getErrorMessage(error, options),
      code: extractErrorCode(payload),
      errors: asApiErrorPayload(payload)?.errors,
    };
  }

  return {
    status: 0,
    message: getErrorMessage(error, options),
  };
}
