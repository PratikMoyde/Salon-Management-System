import {
  listAppointmentsApi,
  updateAppointmentStatusApi,
} from '@/api/appointment.api';
import { listClientsApi } from '@/api/client.api';
import { listServicesApi } from '@/api/service.api';
import { listStaffApi } from '@/api/staff.api';
import { AppointmentFormDialog } from '@/components/appointments/AppointmentFormDialog';
import { DataTable } from '@/components/common/DataTable';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { PageHeader } from '@/components/common/PageHeader';
import { TableSkeleton } from '@/components/common/Skeletons';
import { APPOINTMENT_STATUS_LABELS } from '@/constants/appointmentStatus';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useToast } from '@/hooks/useToast';
import type { Appointment, AppointmentStatus } from '@/types/appointment.types';
import type { Client } from '@/types/client.types';
import type { Service } from '@/types/service.types';
import type { Staff } from '@/types/staff.types';
import { formatDate, formatTime } from '@/utils/date.utils';
import { readEntityId, readEntityName } from '@/utils/entity.utils';
import { getErrorMessage } from '@/utils/error.utils';
import {
  Button,
  FormControl,
  MenuItem,
  Select,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@mui/material';
import { useMemo, useState } from 'react';

interface AppointmentsView {
  appointments: Appointment[];
  clients: Client[];
  services: Service[];
  staff: Staff[];
}

async function loadAppointmentsView(): Promise<AppointmentsView> {
  const [appointments, clients, services, staff] = await Promise.all([
    listAppointmentsApi(),
    listClientsApi(),
    listServicesApi(),
    listStaffApi(),
  ]);
  return { appointments, clients, services, staff };
}

function lookupName(
  ref: Appointment['client'],
  map: Map<string, string>,
  fallback: string,
): string {
  const populated = readEntityName(ref);
  if (populated) return populated;
  const id = readEntityId(ref);
  return map.get(id) ?? fallback;
}

export function AppointmentsPage() {
  const { data: view, loading, error, reload } = useAsyncResource(loadAppointmentsView);
  const { showSuccess, showError } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const clientNames = useMemo(() => {
    const map = new Map<string, string>();
    view?.clients.forEach((client) => map.set(client.id, client.name));
    return map;
  }, [view]);

  const serviceNames = useMemo(() => {
    const map = new Map<string, string>();
    view?.services.forEach((service) => map.set(service.id, service.name));
    return map;
  }, [view]);

  const staffNames = useMemo(() => {
    const map = new Map<string, string>();
    view?.staff.forEach((member) => map.set(member.id, member.name));
    return map;
  }, [view]);

  const createButton = (
    <Button variant="contained" onClick={() => setDialogOpen(true)}>
      Create appointment
    </Button>
  );

  const onStatusChange = async (id: string, status: AppointmentStatus) => {
    setUpdatingId(id);
    try {
      await updateAppointmentStatusApi(id, status);
      showSuccess('Appointment status updated.');
      reload();
    } catch (err) {
      showError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Appointments"
        action={
          !loading && !error && view && view.appointments.length > 0
            ? createButton
            : undefined
        }
      />

      {loading ? <TableSkeleton columns={6} label="Loading appointments…" /> : null}

      {!loading && error ? <ErrorState message={error} onRetry={reload} /> : null}

      {!loading && !error && view && view.appointments.length === 0 ? (
        <EmptyState
          title="No appointments yet"
          description="Create an appointment to get started. The backend calculates duration, end time, and staff conflicts."
          actionLabel="Create appointment"
          onAction={() => setDialogOpen(true)}
        />
      ) : null}

      {!loading && !error && view && view.appointments.length > 0 ? (
        <DataTable ariaLabel="Appointments">
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Start Time</TableCell>
              <TableCell>Client</TableCell>
              <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                Service
              </TableCell>
              <TableCell>Staff</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {view.appointments.map((appointment) => (
              <TableRow hover key={appointment.id}>
                <TableCell>{formatDate(appointment.date)}</TableCell>
                <TableCell>{formatTime(appointment.startTime)}</TableCell>
                <TableCell>
                  {lookupName(appointment.client, clientNames, 'Client')}
                </TableCell>
                <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                  {lookupName(appointment.service, serviceNames, 'Service')}
                </TableCell>
                <TableCell>
                  {lookupName(appointment.staff, staffNames, 'Staff')}
                </TableCell>
                <TableCell>
                  <FormControl size="small" fullWidth>
                    <Select
                      value={appointment.status}
                      disabled={updatingId === appointment.id}
                      aria-label={`Change status: ${appointment.status}`}
                      onChange={(event) => {
                        void onStatusChange(
                          appointment.id,
                          event.target.value as AppointmentStatus,
                        );
                      }}
                    >
                      {(Object.keys(APPOINTMENT_STATUS_LABELS) as AppointmentStatus[]).map(
                        (status) => (
                          <MenuItem key={status} value={status}>
                            {APPOINTMENT_STATUS_LABELS[status]}
                          </MenuItem>
                        ),
                      )}
                    </Select>
                  </FormControl>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </DataTable>
      ) : null}

      {dialogOpen ? (
        <AppointmentFormDialog
          open
          clients={view?.clients ?? []}
          services={view?.services ?? []}
          staff={view?.staff ?? []}
          onClose={() => setDialogOpen(false)}
          onCreated={reload}
        />
      ) : null}
    </>
  );
}
