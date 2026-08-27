import { listPlansApi } from '@/api/plan.api';
import { PlanFormDialog } from '@/components/admin/PlanFormDialog';
import { DataTable } from '@/components/common/DataTable';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { TableSkeleton } from '@/components/common/Skeletons';
import { StatusChip } from '@/components/common/StatusChip';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import type { Plan } from '@/types/plan.types';
import { formatPrice } from '@/utils/entity.utils';
import { planPrice } from '@/utils/plan.utils';
import {
  Button,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import { useState } from 'react';

export function PlansPage() {
  const { data, loading, error, reload } = useAsyncResource(listPlansApi);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);

  const openCreate = () => {
    setEditingPlan(null);
    setDialogOpen(true);
  };

  const openEdit = (plan: Plan) => {
    setEditingPlan(plan);
    setDialogOpen(true);
  };

  const createButton = (
    <Button variant="contained" onClick={openCreate}>
      Create plan
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Plans"
        description="Subscription plans available to assign to salons."
        action={!loading && !error && data && data.length > 0 ? createButton : undefined}
      />

      {loading ? <TableSkeleton columns={7} label="Loading plans…" /> : null}

      {!loading && error ? <ErrorState message={error} onRetry={reload} /> : null}

      {!loading && !error && data && data.length === 0 ? (
        <EmptyState
          title="No plans yet"
          description="Create a plan so salons can be assigned a subscription."
          actionLabel="Create plan"
          onAction={openCreate}
        />
      ) : null}

      {!loading && !error && data && data.length > 0 ? (
        <DataTable ariaLabel="Plans">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Price</TableCell>
              <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                Duration
              </TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                Maximum Staff
              </TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                Maximum Appointments
              </TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((plan) => {
              const active = plan.isActive !== false;
              return (
                <TableRow hover key={plan.id}>
                  <TableCell>{plan.name}</TableCell>
                  <TableCell>{formatPrice(planPrice(plan))}</TableCell>
                  <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                    {plan.durationInDays != null ? `${plan.durationInDays} days` : '—'}
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                    {plan.maxStaff ?? '—'}
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                    {plan.maxAppointments ?? '—'}
                  </TableCell>
                  <TableCell>
                    <StatusChip
                      status={active ? 'ACTIVE' : 'EXPIRED'}
                      label={active ? 'Active' : 'Inactive'}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button size="small" onClick={() => openEdit(plan)}>
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </DataTable>
      ) : null}

      {dialogOpen ? (
        <PlanFormDialog
          key={editingPlan?.id ?? 'create-plan'}
          open
          plan={editingPlan}
          onClose={() => setDialogOpen(false)}
          onSaved={reload}
        />
      ) : null}
    </>
  );
}
