import { AppLayout } from '@/layouts/AppLayout';
import { ForbiddenPage } from '@/pages/ForbiddenPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PlansPage } from '@/pages/admin/PlansPage';
import { SalonsPage } from '@/pages/admin/SalonsPage';
import { SubscriptionHistoryPage } from '@/pages/admin/SubscriptionHistoryPage';
import { AppointmentsPage } from '@/pages/appointments/AppointmentsPage';
import { ClientsPage } from '@/pages/clients/ClientsPage';
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { SubscriptionPage } from '@/pages/subscription/SubscriptionPage';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { RoleRoute } from '@/routes/RoleRoute';
import { USER_ROLES } from '@/constants/roles';
import { Navigate, Route, Routes } from 'react-router-dom';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route
            element={
              <RoleRoute
                allowedRoles={[USER_ROLES.SALON_OWNER, USER_ROLES.RECEPTIONIST]}
              />
            }
          >
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/clients" element={<ClientsPage />} />
          </Route>

          <Route
            element={<RoleRoute allowedRoles={[USER_ROLES.SALON_OWNER]} />}
          >
            <Route path="/subscription" element={<SubscriptionPage />} />
          </Route>

          <Route
            element={<RoleRoute allowedRoles={[USER_ROLES.SUPER_ADMIN]} />}
          >
            <Route path="/admin/plans" element={<PlansPage />} />
            <Route path="/admin/salons" element={<SalonsPage />} />
            <Route
              path="/admin/subscription-history"
              element={<SubscriptionHistoryPage />}
            />
          </Route>

          <Route path="/forbidden" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
