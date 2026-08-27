import { PageLoader } from '@/components/common/PageLoader';
import type { UserRole } from '@/types/auth.types';
import { useAuth } from '@/hooks/useAuth';
import { Navigate, Outlet } from 'react-router-dom';

interface RoleRouteProps {
  allowedRoles: UserRole[];
}

/**
 * UX-only role gate for navigation / page access.
 * Does not replace backend RBAC — APIs still enforce authorization.
 */
export function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoader label="Checking permissions…" />;
  }

  const roleAllowed = Boolean(user && allowedRoles.includes(user.role));

  if (!roleAllowed) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}
