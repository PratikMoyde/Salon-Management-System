/**
 * Lightweight date helpers for display formatting.
 * Business rules (hours, conflicts) remain on the backend.
 */

function parseLocalDate(value: string): Date | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, (month ?? 1) - 1, day ?? 1);
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return 'Invalid date';
  }
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatDate(value: string | Date): string {
  if (typeof value === 'string') {
    const date = parseLocalDate(value);
    if (!date) return 'Invalid date';
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
  }
  if (Number.isNaN(value.getTime())) {
    return 'Invalid date';
  }
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(value);
}

/** Formats an HH:mm wall-clock string, or a Date / ISO timestamp. */
export function formatTime(value: string | Date): string {
  if (typeof value === 'string' && /^\d{2}:\d{2}/.test(value) && !value.includes('T')) {
    return value.slice(0, 5);
  }
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return 'Invalid time';
  }
  return new Intl.DateTimeFormat(undefined, {
    timeStyle: 'short',
  }).format(date);
}

/** Backend startTime is HH:mm. HTML time inputs may include seconds. */
export function toHhMm(value: string): string {
  return value.slice(0, 5);
}
