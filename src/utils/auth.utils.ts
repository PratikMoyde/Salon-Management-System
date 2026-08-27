import type { AuthUser, UserRole } from '@/types/auth.types';
import { ALL_ROLES } from '@/constants/roles';

function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && (ALL_ROLES as string[]).includes(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * Validates the backend auth user payload. Does not invent or rename fields.
 */
export function parseAuthUser(payload: unknown): AuthUser {
  if (!isRecord(payload)) {
    throw new Error('Invalid user payload from the server.');
  }

  const { id, name, email, role, salonId } = payload;

  if (typeof id !== 'string' || typeof name !== 'string' || typeof email !== 'string') {
    throw new Error('Auth user is missing required fields (id, name, email).');
  }

  if (!isUserRole(role)) {
    throw new Error('Invalid user role returned by the server.');
  }

  if (salonId !== null && typeof salonId !== 'string') {
    throw new Error('Auth user salonId must be a string or null.');
  }

  return {
    id,
    name,
    email,
    role,
    salonId,
  };
}
