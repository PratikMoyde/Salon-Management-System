import { isValidObjectId } from 'mongoose';
import { AppointmentModel } from '../models/Appointment.js';
import { ClientModel } from '../models/Client.js';
import { SalonModel } from '../models/Salon.js';
import { ServiceModel } from '../models/Service.js';
import { StaffModel } from '../models/Staff.js';
import type { AppointmentStatus } from '../types/enums.js';
import { ApiError } from '../utils/apiError.util.js';
import {
  addMinutesToTime,
  intervalsOverlap,
  isWithinWorkingHours,
  parseAppointmentDate,
} from '../utils/time.util.js';
import { assertActiveSubscription, assertAppointmentLimit } from './subscription.service.js';

export const STAFF_CONFLICT_MESSAGE =
  'Staff member already has an active appointment during this time.';

function assertObjectId(id: string, label: string): void {
  if (!isValidObjectId(id)) {
    throw new ApiError('VALIDATION_ERROR', `Invalid ${label}`);
  }
}

export async function createAppointment(params: {
  salonId: string;
  clientId: string;
  serviceId: string;
  staffId: string;
  date: string;
  startTime: string;
  notes?: string;
}) {
  await assertActiveSubscription(params.salonId);
  await assertAppointmentLimit(params.salonId);

  assertObjectId(params.clientId, 'client');
  assertObjectId(params.serviceId, 'service');
  assertObjectId(params.staffId, 'staff');

  let date: Date;
  try {
    date = parseAppointmentDate(params.date);
  } catch {
    throw new ApiError('VALIDATION_ERROR', 'date must be YYYY-MM-DD');
  }

  const salon = await SalonModel.findById(params.salonId);
  if (!salon || !salon.isActive) {
    throw new ApiError('NOT_FOUND', 'Salon not found');
  }

  const [client, service, staff] = await Promise.all([
    ClientModel.findOne({ _id: params.clientId, salonId: params.salonId, isActive: true }),
    ServiceModel.findOne({ _id: params.serviceId, salonId: params.salonId, isActive: true }),
    StaffModel.findOne({ _id: params.staffId, salonId: params.salonId, isActive: true }),
  ]);

  if (!client) {
    throw new ApiError('NOT_FOUND', 'Client not found in this salon');
  }
  if (!service) {
    throw new ApiError('NOT_FOUND', 'Service not found in this salon');
  }
  if (!staff) {
    throw new ApiError('NOT_FOUND', 'Staff not found in this salon');
  }

  const endTime = addMinutesToTime(params.startTime, service.durationMinutes);

  if (
    !isWithinWorkingHours(
      params.startTime,
      endTime,
      salon.openingHour,
      salon.closingHour,
    )
  ) {
    throw new ApiError(
      'VALIDATION_ERROR',
      `Appointment must fall fully within working hours (${salon.openingHour}–${salon.closingHour})`,
    );
  }

  await assertNoStaffConflict({
    salonId: params.salonId,
    staffId: params.staffId,
    date,
    startTime: params.startTime,
    endTime,
  });

  const appointment = await AppointmentModel.create({
    salonId: params.salonId,
    client: client._id,
    service: service._id,
    staff: staff._id,
    date,
    startTime: params.startTime,
    endTime,
    status: 'PENDING',
    notes: params.notes ?? '',
  });

  return appointment;
}

export async function assertNoStaffConflict(params: {
  salonId: string;
  staffId: string;
  date: Date;
  startTime: string;
  endTime: string;
  excludeAppointmentId?: string;
}): Promise<void> {
  const dayStart = params.date;
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

  const filter: Record<string, unknown> = {
    salonId: params.salonId,
    staff: params.staffId,
    date: { $gte: dayStart, $lt: dayEnd },
    status: { $ne: 'CANCELLED' },
  };

  if (params.excludeAppointmentId) {
    filter._id = { $ne: params.excludeAppointmentId };
  }

  const existing = await AppointmentModel.find(filter).select('startTime endTime status');

  for (const appt of existing) {
    if (
      intervalsOverlap(params.startTime, params.endTime, appt.startTime, appt.endTime)
    ) {
      throw new ApiError('STAFF_CONFLICT', STAFF_CONFLICT_MESSAGE);
    }
  }
}

export async function listAppointments(params: {
  salonId: string;
  date?: string;
  status?: AppointmentStatus;
}) {
  const filter: Record<string, unknown> = { salonId: params.salonId };

  if (params.status) {
    filter.status = params.status;
  }

  if (params.date) {
    let day: Date;
    try {
      day = parseAppointmentDate(params.date);
    } catch {
      throw new ApiError('VALIDATION_ERROR', 'date must be YYYY-MM-DD');
    }
    filter.date = {
      $gte: day,
      $lt: new Date(day.getTime() + 24 * 60 * 60 * 1000),
    };
  }

  return AppointmentModel.find(filter)
    .populate('client', 'name phone email')
    .populate('service', 'name durationMinutes price')
    .populate('staff', 'name')
    .sort({ date: 1, startTime: 1 });
}

export async function updateAppointmentStatus(params: {
  salonId: string;
  appointmentId: string;
  status: AppointmentStatus;
}) {
  assertObjectId(params.appointmentId, 'appointment id');

  const appointment = await AppointmentModel.findOne({
    _id: params.appointmentId,
    salonId: params.salonId,
  });

  if (!appointment) {
    throw new ApiError('NOT_FOUND', 'Appointment not found');
  }

  appointment.status = params.status;
  await appointment.save();
  return appointment;
}

export function serializeAppointment(appt: {
  _id: { toString(): string };
  salonId: { toString(): string };
  client: unknown;
  service: unknown;
  staff: unknown;
  date: Date;
  startTime: string;
  endTime: string;
  status: string;
  notes?: string | null;
}) {
  return {
    id: appt._id.toString(),
    salonId: appt.salonId.toString(),
    client: appt.client,
    service: appt.service,
    staff: appt.staff,
    date: appt.date.toISOString().slice(0, 10),
    startTime: appt.startTime,
    endTime: appt.endTime,
    status: appt.status,
    notes: appt.notes ?? '',
  };
}
