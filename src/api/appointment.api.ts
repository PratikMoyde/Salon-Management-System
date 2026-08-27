import { asList, getApi, patchApi, postApi } from '@/api/http';
import type {
  Appointment,
  AppointmentListQuery,
  AppointmentStatus,
  CreateAppointmentRequest,
} from '@/types/appointment.types';

/**
 * GET /appointments
 * Roles: SALON_OWNER, RECEPTIONIST. Flat array (no pagination).
 */
export async function listAppointmentsApi(
  query: AppointmentListQuery = {},
): Promise<Appointment[]> {
  const params: Record<string, unknown> = {};
  if (query.date) params.date = query.date;
  if (query.status) params.status = query.status;
  const data = await getApi<Appointment[]>(
    '/appointments',
    Object.keys(params).length > 0 ? params : undefined,
  );
  return asList(data);
}

/**
 * POST /appointments
 * Body: { client, service, staff, date, startTime } — no salonId/endTime/duration.
 */
export async function createAppointmentApi(
  body: CreateAppointmentRequest,
): Promise<Appointment> {
  return postApi<Appointment, CreateAppointmentRequest>('/appointments', body);
}

/**
 * PATCH /appointments/:id/status
 * Body: { status }
 */
export async function updateAppointmentStatusApi(
  id: string,
  status: AppointmentStatus,
): Promise<Appointment> {
  return patchApi<Appointment, { status: AppointmentStatus }>(
    `/appointments/${id}/status`,
    { status },
  );
}
