import type { EntityRef } from '@/types/appointment.types';

export function readEntityId(value: EntityRef | null | undefined): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (typeof value.id === 'string' && value.id) return value.id;
  if (typeof value._id === 'string' && value._id) return value._id;
  return '';
}

export function readEntityName(value: EntityRef | null | undefined): string | undefined {
  if (!value || typeof value === 'string') return undefined;
  return value.name;
}

export function formatPrice(value: number | undefined | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return '—';
  }
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}
