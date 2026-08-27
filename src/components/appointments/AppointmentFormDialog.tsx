import { createAppointmentApi } from '@/api/appointment.api';
import { useMobileDialog } from '@/hooks/useMobileDialog';
import { useToast } from '@/hooks/useToast';
import type { Client } from '@/types/client.types';
import type { Service } from '@/types/service.types';
import type { Staff } from '@/types/staff.types';
import { toHhMm } from '@/utils/date.utils';
import { getErrorMessage } from '@/utils/error.utils';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

const appointmentSchema = z.object({
  client: z.string().min(1, 'Client is required'),
  service: z.string().min(1, 'Service is required'),
  staff: z.string().min(1, 'Staff is required'),
  date: z.string().min(1, 'Date is required'),
  startTime: z.string().min(1, 'Start time is required'),
});

type AppointmentFormValues = z.infer<typeof appointmentSchema>;

interface AppointmentFormDialogProps {
  open: boolean;
  clients: Client[];
  services: Service[];
  staff: Staff[];
  onClose: () => void;
  onCreated: () => void;
}

export function AppointmentFormDialog({
  open,
  clients,
  services,
  staff,
  onClose,
  onCreated,
}: AppointmentFormDialogProps) {
  const { showSuccess } = useToast();
  const fullScreen = useMobileDialog();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      client: '',
      service: '',
      staff: '',
      date: '',
      startTime: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await createAppointmentApi({
        client: values.client,
        service: values.service,
        staff: values.staff,
        date: values.date,
        startTime: toHhMm(values.startTime),
      });
      showSuccess('Appointment created.');
      onCreated();
      onClose();
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    }
  });

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      fullScreen={fullScreen}
      aria-labelledby="create-appointment-title"
    >
      <DialogTitle id="create-appointment-title">Create appointment</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="create-appointment-form"
          spacing={2}
          sx={{ mt: 1 }}
          onSubmit={onSubmit}
          noValidate
        >
          {submitError ? (
            <Alert severity="error" role="alert">
              {submitError}
            </Alert>
          ) : null}

          <Controller
            name="client"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label="Client"
                fullWidth
                required
                autoFocus
                disabled={isSubmitting}
                error={Boolean(errors.client)}
                helperText={errors.client?.message}
              >
                {clients.map((client) => (
                  <MenuItem key={client.id} value={client.id}>
                    {client.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Controller
            name="service"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label="Service"
                fullWidth
                required
                disabled={isSubmitting}
                error={Boolean(errors.service)}
                helperText={errors.service?.message}
              >
                {services.map((service) => (
                  <MenuItem key={service.id} value={service.id}>
                    {service.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Controller
            name="staff"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                select
                label="Staff"
                fullWidth
                required
                disabled={isSubmitting}
                error={Boolean(errors.staff)}
                helperText={errors.staff?.message}
              >
                {staff.map((member) => (
                  <MenuItem key={member.id} value={member.id}>
                    {member.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />

          <Controller
            name="date"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                type="date"
                label="Date"
                fullWidth
                required
                disabled={isSubmitting}
                error={Boolean(errors.date)}
                helperText={errors.date?.message}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            )}
          />

          <Controller
            name="startTime"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                type="time"
                label="Start Time"
                fullWidth
                required
                disabled={isSubmitting}
                error={Boolean(errors.startTime)}
                helperText={errors.startTime?.message}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            )}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          type="submit"
          form="create-appointment-form"
          variant="contained"
          disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {isSubmitting ? 'Saving…' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
