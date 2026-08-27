import { listPlansApi } from '@/api/plan.api';
import { applySalonSubscriptionApi } from '@/api/salon.api';
import {
  SUBSCRIPTION_ACTION_LABELS,
  SUBSCRIPTION_ACTION_OPTIONS,
} from '@/constants/subscriptionAction';
import { useMobileDialog } from '@/hooks/useMobileDialog';
import { useToast } from '@/hooks/useToast';
import type { Plan } from '@/types/plan.types';
import type { Salon } from '@/types/salon.types';
import type { SubscriptionAction } from '@/types/subscription.types';
import { formatPrice } from '@/utils/entity.utils';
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
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

const subscriptionActionSchema = z.object({
  planId: z.string().min(1, 'Select a plan'),
  action: z.enum(['ASSIGN', 'RENEW', 'UPGRADE']),
});

type SubscriptionActionFormValues = z.infer<typeof subscriptionActionSchema>;

interface SalonSubscriptionDialogProps {
  open: boolean;
  salon: Salon;
  onClose: () => void;
  onApplied: () => void;
}

export function SalonSubscriptionDialog({
  open,
  salon,
  onClose,
  onApplied,
}: SalonSubscriptionDialogProps) {
  const { showSuccess } = useToast();
  const fullScreen = useMobileDialog();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [plansError, setPlansError] = useState<string | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SubscriptionActionFormValues>({
    resolver: zodResolver(subscriptionActionSchema),
    defaultValues: {
      planId: '',
      action: 'ASSIGN',
    },
  });

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    void (async () => {
      try {
        const items = await listPlansApi();
        if (cancelled) return;
        const active = items.filter((plan) => plan.isActive !== false);
        setPlans(active.length > 0 ? active : items);
        setPlansError(null);
      } catch (error) {
        if (cancelled) return;
        setPlans([]);
        setPlansError(getErrorMessage(error));
      } finally {
        if (!cancelled) {
          setLoadingPlans(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open]);

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await applySalonSubscriptionApi(salon.id, {
        planId: values.planId,
        action: values.action as SubscriptionAction,
      });
      showSuccess('Subscription updated.');
      onApplied();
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
      aria-labelledby="salon-subscription-title"
    >
      <DialogTitle id="salon-subscription-title">Manage subscription</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="salon-subscription-form"
          spacing={2}
          sx={{ mt: 1 }}
          onSubmit={onSubmit}
          noValidate
        >
          <Typography color="text.secondary">
            Salon: <strong>{salon.name}</strong>
          </Typography>
          {submitError ? (
            <Alert severity="error" role="alert">
              {submitError}
            </Alert>
          ) : null}
          {plansError ? (
            <Alert severity="error" role="alert">
              {plansError}
            </Alert>
          ) : null}
          <Controller
            name="action"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth required error={Boolean(errors.action)} disabled={isSubmitting}>
                <InputLabel id="subscription-action-label">Action</InputLabel>
                <Select {...field} labelId="subscription-action-label" label="Action">
                  {SUBSCRIPTION_ACTION_OPTIONS.map((action) => (
                    <MenuItem key={action} value={action}>
                      {SUBSCRIPTION_ACTION_LABELS[action]}
                    </MenuItem>
                  ))}
                </Select>
                {errors.action ? (
                  <FormHelperText>{errors.action.message}</FormHelperText>
                ) : null}
              </FormControl>
            )}
          />
          <Controller
            name="planId"
            control={control}
            render={({ field }) => (
              <FormControl
                fullWidth
                required
                error={Boolean(errors.planId)}
                disabled={isSubmitting || loadingPlans || Boolean(plansError)}
              >
                <InputLabel id="subscription-plan-label">Plan</InputLabel>
                <Select {...field} labelId="subscription-plan-label" label="Plan">
                  {plans.map((plan) => (
                    <MenuItem key={plan.id} value={plan.id}>
                      {plan.name}
                      {plan.price != null ? ` (${formatPrice(plan.price)})` : ''}
                    </MenuItem>
                  ))}
                </Select>
                {errors.planId ? (
                  <FormHelperText>{errors.planId.message}</FormHelperText>
                ) : (
                  <FormHelperText>
                    {loadingPlans
                      ? 'Loading plans…'
                      : 'ASSIGN, RENEW, or UPGRADE via the backend.'}
                  </FormHelperText>
                )}
              </FormControl>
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
          form="salon-subscription-form"
          variant="contained"
          disabled={isSubmitting || loadingPlans || Boolean(plansError) || plans.length === 0}
          startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {isSubmitting ? 'Applying…' : 'Apply'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
