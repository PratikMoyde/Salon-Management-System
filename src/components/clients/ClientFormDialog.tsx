import { createClientApi } from '@/api/client.api';
import { useMobileDialog } from '@/hooks/useMobileDialog';
import { useToast } from '@/hooks/useToast';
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

const clientSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  phone: z.string().trim().min(7, 'Enter a valid phone number'),
  email: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), {
      message: 'Enter a valid email address',
    }),
  notes: z.string().trim().optional(),
});

type ClientFormValues = z.infer<typeof clientSchema>;

interface ClientFormDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function ClientFormDialog({ open, onClose, onCreated }: ClientFormDialogProps) {
  const { showSuccess } = useToast();
  const fullScreen = useMobileDialog();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      notes: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await createClientApi({
        name: values.name.trim(),
        phone: values.phone.trim(),
        email: values.email?.trim() || undefined,
        notes: values.notes?.trim() || undefined,
      });
      showSuccess('Client created.');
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
      aria-labelledby="create-client-title"
    >
      <DialogTitle id="create-client-title">Create client</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="create-client-form"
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
            autoComplete="name"
            disabled={isSubmitting}
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register('name')}
          />
          <TextField
            label="Phone"
            fullWidth
            required
            autoComplete="tel"
            disabled={isSubmitting}
            error={Boolean(errors.phone)}
            helperText={errors.phone?.message}
            {...register('phone')}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            autoComplete="email"
            disabled={isSubmitting}
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
            {...register('email')}
          />
          <TextField
            label="Notes"
            fullWidth
            multiline
            minRows={2}
            disabled={isSubmitting}
            error={Boolean(errors.notes)}
            helperText={errors.notes?.message}
            {...register('notes')}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          type="submit"
          form="create-client-form"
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
