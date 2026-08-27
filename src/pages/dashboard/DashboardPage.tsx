import { getTodayAttendanceApi } from '@/api/attendance.api';
import { getDashboardApi } from '@/api/dashboard.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { DashboardSkeleton } from '@/components/common/Skeletons';
import { StatusChip } from '@/components/common/StatusChip';
import { USER_ROLES } from '@/constants/roles';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useAuth } from '@/hooks/useAuth';
import type { AttendanceToday } from '@/types/attendance.types';
import {
  isAdminDashboard,
  type AdminDashboardData,
  type DashboardData,
  type TenantDashboardData,
} from '@/types/dashboard.types';
import { formatDate, formatDateTime } from '@/utils/date.utils';
import { Card, CardContent, Grid, Typography } from '@mui/material';
import { useCallback } from 'react';

interface DashboardView {
  dashboard: DashboardData;
  attendance: AttendanceToday | null;
}

async function loadDashboardView(isTenant: boolean): Promise<DashboardView> {
  const dashboard = await getDashboardApi();

  let attendance: AttendanceToday | null = null;
  if (isTenant) {
    try {
      attendance = await getTodayAttendanceApi();
    } catch {
      // Attendance is optional on the dashboard.
    }
  }

  return { dashboard, attendance };
}

function MetricCard({
  title,
  value,
  helper,
}: {
  title: string;
  value: string | number;
  helper?: string;
}) {
  return (
    <Card>
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="h4" component="p" sx={{ mt: 1 }}>
          {value}
        </Typography>
        {helper ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {helper}
          </Typography>
        ) : null}
      </CardContent>
    </Card>
  );
}

function TenantDashboard({
  dashboard,
  attendance,
  isOwner,
}: {
  dashboard: TenantDashboardData;
  attendance: AttendanceToday | null;
  isOwner: boolean;
}) {
  const attendanceLabel = attendance
    ? attendance.checkedIn && attendance.attendance?.timestamp
      ? `Checked in at ${formatDateTime(attendance.attendance.timestamp)}`
      : attendance.checkedIn
        ? 'Checked in'
        : 'Not checked in today'
    : dashboard.attendance.status === 'CHECKED_IN' && dashboard.attendance.checkInAt
      ? `Checked in at ${formatDateTime(dashboard.attendance.checkInAt)}`
      : dashboard.attendance.checkedIn
        ? 'Checked in'
        : 'Not checked in today';

  return (
    <>
      <PageHeader title="Dashboard" description="Today’s salon overview" />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard title="Today's appointments" value={dashboard.todayAppointmentCount} />
        </Grid>

        {isOwner ? (
          <>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card>
                <CardContent>
                  <Typography variant="body2" color="text.secondary">
                    Subscription status
                  </Typography>
                  <Typography component="div" sx={{ mt: 1.5 }}>
                    <StatusChip status={dashboard.subscription.status} />
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricCard
                title="Subscription end date"
                value={
                  dashboard.subscription.subscriptionEndDate
                    ? formatDate(dashboard.subscription.subscriptionEndDate)
                    : '—'
                }
              />
            </Grid>
          </>
        ) : null}

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard title="Attendance" value={attendanceLabel} />
        </Grid>
      </Grid>
    </>
  );
}

function AdminDashboard({ dashboard }: { dashboard: AdminDashboardData }) {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Platform overview across salons."
      />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard title="Today's appointments" value={dashboard.todayAppointmentCount} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricCard title="Salons" value={dashboard.salons.length} />
        </Grid>
      </Grid>
      {dashboard.salons.length === 0 ? (
        <EmptyState
          title="No salons yet"
          description="Salons appear here once they exist on the platform."
        />
      ) : (
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {dashboard.salons.map((salon) => (
            <Grid key={salon.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" component="h3">
                    {salon.name}
                  </Typography>
                  <Typography component="div" sx={{ mt: 1 }}>
                    <StatusChip status={salon.subscriptionStatus} />
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const isOwner = user?.role === USER_ROLES.SALON_OWNER;
  const isTenant =
    user?.role === USER_ROLES.SALON_OWNER || user?.role === USER_ROLES.RECEPTIONIST;

  const fetchDashboard = useCallback(async (): Promise<DashboardView> => {
    return loadDashboardView(isTenant);
  }, [isTenant]);

  const { data: view, loading, error, reload } = useAsyncResource(fetchDashboard);

  if (loading) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <DashboardSkeleton />
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <ErrorState message={error} onRetry={reload} />
      </>
    );
  }

  if (!view) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <EmptyState title="No dashboard data" description="Dashboard metrics are not available yet." />
      </>
    );
  }

  if (isAdminDashboard(view.dashboard)) {
    return <AdminDashboard dashboard={view.dashboard} />;
  }

  return (
    <TenantDashboard
      dashboard={view.dashboard}
      attendance={view.attendance}
      isOwner={isOwner}
    />
  );
}
