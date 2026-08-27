import { createPlanApi, updatePlanApi } from '@/api/plan.api';
import { useMobileDialog } from '@/hooks/useMobileDialog';
import { useToast } from '@/hooks/useToast';
import type { Plan } from '@/types/plan.types';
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
  Stack,
  TextField,
} from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const planFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80, 'Name is too long'),
  price: z
    .number({ error: 'Price is required' })
    .min(0, 'Price must be zero or greater'),
  durationInDays: z
    .number({ error: 'Duration is required' })
    .int('Duration must be a whole number')
    .min(1, 'Duration must be at least 1 day')
    .max(3650, 'Duration is too large'),
  maxStaff: z
    .number({ error: 'Maximum staff is required' })
    .int('Maximum staff must be a whole number')
    .min(1, 'Maximum staff must be at least 1'),
  maxAppointments: z
    .number({ error: 'Maximum appointments is required' })
    .int('Maximum appointments must be a whole number')
    .min(1, 'Maximum appointments must be at least 1'),
});

type PlanFormValues = z.infer<typeof planFormSchema>;

interface PlanFormDialogProps {
  open: boolean;
  plan?: Plan | null;
  onClose: () => void;
  onSaved: () => void;
}

export function PlanFormDialog({
  open,
  plan,
  onClose,
  onSaved,
}: PlanFormDialogProps) {
  const isEdit = Boolean(plan);
  const { showSuccess } = useToast();
  const fullScreen = useMobileDialog();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      name: plan?.name ?? '',
      price: plan?.price ?? 0,
      durationInDays: plan?.durationInDays ?? 30,
      maxStaff: plan?.maxStaff ?? 1,
      maxAppointments: plan?.maxAppointments ?? 1,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    const name = values.name.trim();
    const body = {
      name,
      price: values.price,
      durationInDays: values.durationInDays,
      maxStaff: values.maxStaff,
      maxAppointments: values.maxAppointments,
    };
    try {
      if (isEdit && plan) {
        await updatePlanApi(plan.id, body);
      } else {
        await createPlanApi(body);
      }
      showSuccess(isEdit ? 'Plan updated.' : 'Plan created.');
      onSaved();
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
      aria-labelledby="plan-form-title"
    >
      <DialogTitle id="plan-form-title">{isEdit ? 'Edit plan' : 'Create plan'}</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="plan-form"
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
          <TextField
            label="Name"
            fullWidth
            required
            autoFocus
            disabled={isSubmitting}
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register('name')}
          />
          <TextField
            label="Price"
            type="number"
            fullWidth
            required
            disabled={isSubmitting}
            slotProps={{ htmlInput: { min: 0, step: 1 } }}
            error={Boolean(errors.price)}
            helperText={errors.price?.message}
            {...register('price', { valueAsNumber: true })}
          />
          <TextField
            label="Duration in Days"
            type="number"
            fullWidth
            required
            disabled={isSubmitting}
            slotProps={{ htmlInput: { min: 1, step: 1 } }}
            error={Boolean(errors.durationInDays)}
            helperText={errors.durationInDays?.message}
            {...register('durationInDays', { valueAsNumber: true })}
          />
          <TextField
            label="Maximum Staff"
            type="number"
            fullWidth
            required
            disabled={isSubmitting}
            slotProps={{ htmlInput: { min: 1, step: 1 } }}
            error={Boolean(errors.maxStaff)}
            helperText={errors.maxStaff?.message}
            {...register('maxStaff', { valueAsNumber: true })}
          />
          <TextField
            label="Maximum Appointments"
            type="number"
            fullWidth
            required
            disabled={isSubmitting}
            slotProps={{ htmlInput: { min: 1, step: 1 } }}
            error={Boolean(errors.maxAppointments)}
            helperText={errors.maxAppointments?.message}
            {...register('maxAppointments', { valueAsNumber: true })}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          type="submit"
          form="plan-form"
          variant="contained"
          disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {isSubmitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
