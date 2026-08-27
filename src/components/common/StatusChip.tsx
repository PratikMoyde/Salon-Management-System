import type { AppointmentStatus } from '@/types/appointment.types';
import type {
  SubscriptionAction,
  SubscriptionStatus,
} from '@/types/subscription.types';
import { APPOINTMENT_STATUS_LABELS } from '@/constants/appointmentStatus';
import { SUBSCRIPTION_ACTION_LABELS } from '@/constants/subscriptionAction';
import { SUBSCRIPTION_STATUS_LABELS } from '@/constants/subscriptionStatus';
import { Chip } from '@mui/material';

type StatusChipValue =
  | AppointmentStatus
  | SubscriptionStatus
  | SubscriptionAction
  | string;

interface StatusChipProps {
  status: StatusChipValue;
  label?: string;
}

function resolveColor(
  status: StatusChipValue,
): 'default' | 'success' | 'warning' | 'error' | 'info' | 'primary' | 'secondary' {
  switch (status) {
    case 'ACTIVE':
    case 'CONFIRMED':
    case 'COMPLETED':
    case 'RENEW':
      return 'success';
    case 'PENDING':
    case 'UPGRADE':
      return 'warning';
    case 'CANCELLED':
    case 'EXPIRED':
    case 'NONE':
      return 'error';
    case 'ASSIGN':
      return 'info';
    default:
      return 'default';
  }
}

function resolveLabel(status: StatusChipValue, label?: string): string {
  if (label) return label;
  if (status in APPOINTMENT_STATUS_LABELS) {
    return APPOINTMENT_STATUS_LABELS[status as AppointmentStatus];
  }
  if (status in SUBSCRIPTION_STATUS_LABELS) {
    return SUBSCRIPTION_STATUS_LABELS[status as SubscriptionStatus];
  }
  if (status in SUBSCRIPTION_ACTION_LABELS) {
    return SUBSCRIPTION_ACTION_LABELS[status as SubscriptionAction];
  }
  return String(status);
}

/**
 * Status / action indicator with both color and text label (a11y: not color-only).
 */
export function StatusChip({ status, label }: StatusChipProps) {
  const text = resolveLabel(status, label);
  return (
    <Chip
      size="small"
      label={text}
      color={resolveColor(status)}
      variant="outlined"
      aria-label={`Status: ${text}`}
    />
  );
}
