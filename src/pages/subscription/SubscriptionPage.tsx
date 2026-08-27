import { getSubscriptionStatusApi } from '@/api/subscription.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { DetailSkeleton } from '@/components/common/Skeletons';
import { StatusChip } from '@/components/common/StatusChip';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { formatDate } from '@/utils/date.utils';
import { formatPrice } from '@/utils/entity.utils';
import {
  Alert,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';

export function SubscriptionPage() {
  const { data, loading, error, reload } = useAsyncResource(getSubscriptionStatusApi);

  return (
    <>
      <PageHeader
        title="Subscription"
        description="Current plan, billing period, and limits for this salon."
      />

      {loading ? <DetailSkeleton label="Loading subscription…" /> : null}

      {!loading && error ? <ErrorState message={error} onRetry={reload} /> : null}

      {!loading && !error && !data ? (
        <EmptyState
          title="No subscription"
          description="No subscription is assigned to this salon yet."
        />
      ) : null}

      {!loading && !error && data ? (
        <Grid container spacing={2}>
          {data.subscriptionStatus === 'EXPIRED' ? (
            <Grid size={{ xs: 12 }}>
              <Alert severity="warning" role="status">
                Your subscription has expired. Please contact the administrator.
              </Alert>
            </Grid>
          ) : null}
          <Grid size={{ xs: 12, md: 7 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" component="h3" gutterBottom>
                  Plan details
                </Typography>
                <Table size="small" aria-label="Subscription details">
                  <TableBody>
                    <TableRow>
                      <TableCell component="th" scope="row" sx={{ width: 200 }}>
                        Salon
                      </TableCell>
                      <TableCell>{data.salonName}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th" scope="row">
                        Plan
                      </TableCell>
                      <TableCell>{data.currentPlan?.name ?? '—'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th" scope="row">
                        Price
                      </TableCell>
                      <TableCell>
                        {formatPrice(data.currentPlan?.price)}
                        {data.currentPlan?.durationInDays != null
                          ? ` / ${data.currentPlan.durationInDays} days`
                          : ''}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th" scope="row">
                        Status
                      </TableCell>
                      <TableCell>
                        <StatusChip status={data.subscriptionStatus} />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th" scope="row">
                        Start date
                      </TableCell>
                      <TableCell>
                        {data.subscriptionStartDate
                          ? formatDate(data.subscriptionStartDate)
                          : '—'}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th" scope="row">
                        End date
                      </TableCell>
                      <TableCell>
                        {data.subscriptionEndDate
                          ? formatDate(data.subscriptionEndDate)
                          : '—'}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" component="h3" gutterBottom>
                  Limits
                </Typography>
                <Table size="small" aria-label="Subscription limits">
                  <TableBody>
                    <TableRow>
                      <TableCell component="th" scope="row">
                        Maximum staff
                      </TableCell>
                      <TableCell>{data.currentPlan?.maxStaff ?? '—'}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell component="th" scope="row">
                        Maximum appointments
                      </TableCell>
                      <TableCell>{data.currentPlan?.maxAppointments ?? '—'}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      ) : null}
    </>
  );
}
