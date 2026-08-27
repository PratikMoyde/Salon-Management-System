import { listSalonsApi } from '@/api/salon.api';
import { listSubscriptionHistoryApi } from '@/api/subscription.api';
import { DataTable } from '@/components/common/DataTable';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { TableSkeleton } from '@/components/common/Skeletons';
import { StatusChip } from '@/components/common/StatusChip';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import type { Salon } from '@/types/salon.types';
import type {
  PopulatedPlanRef,
  SubscriptionHistory,
  SubscriptionHistoryRow,
} from '@/types/subscription.types';
import { formatDate, formatDateTime } from '@/utils/date.utils';
import { formatPrice, readEntityId, readEntityName } from '@/utils/entity.utils';
import { planPrice } from '@/utils/plan.utils';
import {
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import { useCallback } from 'react';

function resolvePlanName(plan: PopulatedPlanRef): string {
  if (typeof plan === 'string') return plan;
  return readEntityName(plan) || readEntityId(plan) || '—';
}

function resolvePlanPriceValue(entry: SubscriptionHistory): number | null {
  if (typeof entry.price === 'number') return entry.price;
  const plan = entry.planId;
  if (typeof plan !== 'string') {
    return planPrice(plan);
  }
  return null;
}

async function loadAdminHistoryRows(): Promise<SubscriptionHistoryRow[]> {
  const [salons, history] = await Promise.all([
    listSalonsApi(),
    listSubscriptionHistoryApi(),
  ]);
  const salonsById = new Map<string, Salon>(salons.map((salon) => [salon.id, salon]));

  const rows: SubscriptionHistoryRow[] = history.map((entry) => ({
    id: entry.id,
    salonName: salonsById.get(entry.salonId)?.name || entry.salonId,
    planName: resolvePlanName(entry.planId),
    action: entry.action,
    startDate: entry.startDate,
    endDate: entry.endDate,
    price: resolvePlanPriceValue(entry),
    createdAt: entry.createdAt,
  }));

  rows.sort((a, b) => {
    const aTime = new Date(a.createdAt).getTime();
    const bTime = new Date(b.createdAt).getTime();
    return bTime - aTime;
  });

  return rows;
}

export function SubscriptionHistoryPage() {
  const loader = useCallback(() => loadAdminHistoryRows(), []);
  const { data, loading, error, reload } = useAsyncResource(loader);

  return (
    <>
      <PageHeader
        title="Subscription History"
        description="Assign, renew, and upgrade events across salons."
      />

      {loading ? (
        <TableSkeleton columns={7} label="Loading subscription history…" />
      ) : null}

      {!loading && error ? <ErrorState message={error} onRetry={reload} /> : null}

      {!loading && !error && data && data.length === 0 ? (
        <EmptyState
          title="No subscription history"
          description="History appears after a plan is assigned, renewed, or upgraded on a salon."
        />
      ) : null}

      {!loading && !error && data && data.length > 0 ? (
        <DataTable ariaLabel="Subscription history">
          <TableHead>
            <TableRow>
              <TableCell>Salon</TableCell>
              <TableCell>Plan</TableCell>
              <TableCell>Action</TableCell>
              <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                Start Date
              </TableCell>
              <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                End Date
              </TableCell>
              <TableCell>Price</TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                Created At
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((row) => (
              <TableRow hover key={row.id}>
                <TableCell>{row.salonName}</TableCell>
                <TableCell>{row.planName}</TableCell>
                <TableCell>
                  <StatusChip status={row.action} />
                </TableCell>
                <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                  {formatDate(row.startDate)}
                </TableCell>
                <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                  {formatDate(row.endDate)}
                </TableCell>
                <TableCell>{formatPrice(row.price)}</TableCell>
                <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                  {formatDateTime(row.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </DataTable>
      ) : null}
    </>
  );
}
