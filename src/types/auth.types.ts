import type { UserRole } from './enums.js';

export type { UserRole };

export interface AuthUser {
  userId: string;
  role: UserRole;
  salonId: string | null;
}
