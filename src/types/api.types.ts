/**
 * Shared API envelope and error shapes aligned with the Salon CRM backend.
 */

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

/**
 * Backend error body: `{ success: false, error: "<CODE>", message: "..." }`.
 * `code` is accepted as an alias if present.
 */
export interface ApiErrorPayload {
  success?: false;
  message?: string;
  code?: string;
  error?: string | { code?: string; message?: string; details?: unknown };
  errors?: Record<string, string[]>;
  details?: unknown;
}

export interface ApiError {
  status: number;
  message: string;
  code?: string;
  errors?: Record<string, string[]>;
}
