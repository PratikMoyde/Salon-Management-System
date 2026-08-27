import type { AuthUser } from './auth.types.js';
import type { Request } from 'express';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      /** Tenant salon id derived from JWT — set by attachTenantSalonId */
      salonId?: string;
    }
  }
}

export type AuthenticatedRequest = Request & { user: AuthUser };
export type TenantRequest = AuthenticatedRequest & { salonId: string };

export {};
