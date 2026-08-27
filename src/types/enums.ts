/** Shared enums / constants used across models */

export const USER_ROLES = ['SUPER_ADMIN', 'SALON_OWNER', 'RECEPTIONIST'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const SUBSCRIPTION_STATUSES = ['ACTIVE', 'EXPIRED', 'NONE'] as const;
export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const APPOINTMENT_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'CANCELLED',
  'COMPLETED',
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const SUBSCRIPTION_HISTORY_ACTIONS = ['ASSIGN', 'RENEW', 'UPGRADE'] as const;
export type SubscriptionHistoryAction = (typeof SUBSCRIPTION_HISTORY_ACTIONS)[number];

export const ATTENDANCE_STATUSES = ['CHECKED_IN', 'CHECKED_OUT', 'OUT_OF_RANGE'] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

/** HH:mm wall-clock string */
export const TIME_HH_MM_REGEX = /^\d{2}:\d{2}$/;

export const SUBSCRIPTION_EXPIRED_MESSAGE =
  'Your subscription has expired. Please contact the administrator to renew your plan.';
