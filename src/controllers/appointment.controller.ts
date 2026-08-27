import type { Request, Response } from 'express';
import {
  createAppointment,
  listAppointments,
  serializeAppointment,
  updateAppointmentStatus,
} from '../services/appointment.service.js';
import { getTenantSalonId } from '../middleware/tenant.middleware.js';
import type { AppointmentStatus } from '../types/enums.js';
import { APPOINTMENT_STATUSES } from '../types/enums.js';
import { ApiError } from '../utils/apiError.util.js';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { asyncHandler, assertAuthenticated } from '../utils/asyncHandler.util.js';

export const createAppointmentHandler = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const salonId = getTenantSalonId(req);
  const { client, service, staff, date, startTime, notes } = req.body as {
    client: string;
    service: string;
    staff: string;
    date: string;
    startTime: string;
    notes?: string;
  };

  // Reject client-supplied endTime / salonId even if present
  if ('endTime' in (req.body as object) || 'salonId' in (req.body as object)) {
    throw new ApiError(
      'VALIDATION_ERROR',
      'endTime and salonId must not be provided; they are derived server-side',
    );
  }

  const appointment = await createAppointment({
    salonId,
    clientId: client,
    serviceId: service,
    staffId: staff,
    date,
    startTime,
    notes,
  });

  sendSuccess(res, serializeAppointment(appointment), 201, 'Appointment created');
});

export const listAppointmentsHandler = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const salonId = getTenantSalonId(req);
  const date = typeof req.query.date === 'string' ? req.query.date : undefined;
  const statusRaw = typeof req.query.status === 'string' ? req.query.status : undefined;

  let status: AppointmentStatus | undefined;
  if (statusRaw) {
    if (!(APPOINTMENT_STATUSES as readonly string[]).includes(statusRaw)) {
      throw new ApiError('VALIDATION_ERROR', 'Invalid status filter');
    }
    status = statusRaw as AppointmentStatus;
  }

  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new ApiError('VALIDATION_ERROR', 'date must be YYYY-MM-DD');
  }

  const rows = await listAppointments({ salonId, date, status });
  sendSuccess(
    res,
    rows.map((r) => serializeAppointment(r)),
  );
});

export const updateAppointmentStatusHandler = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const salonId = getTenantSalonId(req);
  const id = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0];
  if (!id) {
    throw new ApiError('VALIDATION_ERROR', 'Appointment id is required');
  }

  const { status } = req.body as { status: AppointmentStatus };
  const appointment = await updateAppointmentStatus({
    salonId,
    appointmentId: id,
    status,
  });

  sendSuccess(res, serializeAppointment(appointment), 200, 'Status updated');
});
