import { listSalonsApi } from '@/api/salon.api';
import { SalonSubscriptionDialog } from '@/components/admin/SalonSubscriptionDialog';
import { DataTable } from '@/components/common/DataTable';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { TableSkeleton } from '@/components/common/Skeletons';
import { StatusChip } from '@/components/common/StatusChip';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import type { Salon } from '@/types/salon.types';
import { formatDate } from '@/utils/date.utils';
import { salonPlanLabel } from '@/utils/salon.utils';
import {
  Button,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import { useState } from 'react';

export function SalonsPage() {
  const { data, loading, error, reload } = useAsyncResource(listSalonsApi);
  const [selectedSalon, setSelectedSalon] = useState<Salon | null>(null);

  return (
    <>
      <PageHeader
        title="Salons"
        description="Platform salons and their current subscriptions. Assign, renew, or upgrade when needed."
      />

      {loading ? <TableSkeleton columns={6} label="Loading salons…" /> : null}

      {!loading && error ? <ErrorState message={error} onRetry={reload} /> : null}

      {!loading && !error && data && data.length === 0 ? (
        <EmptyState
          title="No salons yet"
          description="Salons appear here once they exist in the platform."
        />
      ) : null}

      {!loading && !error && data && data.length > 0 ? (
        <DataTable ariaLabel="Salons">
          <TableHead>
            <TableRow>
              <TableCell>Salon</TableCell>
              <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                Address
              </TableCell>
              <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                Current Plan
              </TableCell>
              <TableCell>Subscription Status</TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                Subscription End Date
              </TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((salon) => (
              <TableRow hover key={salon.id}>
                <TableCell>{salon.name}</TableCell>
                <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                  {salon.address || '—'}
                </TableCell>
                <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                  {salonPlanLabel(salon)}
                </TableCell>
                <TableCell>
                  {salon.subscriptionStatus ? (
                    <StatusChip status={salon.subscriptionStatus} />
                  ) : (
                    '—'
                  )}
                </TableCell>
                <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                  {salon.subscriptionEndDate
                    ? formatDate(salon.subscriptionEndDate)
                    : '—'}
                </TableCell>
                <TableCell align="right">
                  <Button size="small" onClick={() => setSelectedSalon(salon)}>
                    Manage subscription
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </DataTable>
      ) : null}

      {selectedSalon ? (
        <SalonSubscriptionDialog
          key={selectedSalon.id}
          open
          salon={selectedSalon}
          onClose={() => setSelectedSalon(null)}
          onApplied={reload}
        />
      ) : null}
    </>
  );
}
