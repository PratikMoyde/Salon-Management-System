export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED';

/**
 * Populated ref from appointment list, or a raw ObjectId string on create response.
 * Mongoose populate JSON uses `_id`; serializers may also send `id`.
 */
export type EntityRef =
  | string
  | {
      id?: string;
      _id?: string;
      name?: string;
    };

export interface Appointment {
  id: string;
  salonId?: string;
  client: EntityRef;
  service: EntityRef;
  staff: EntityRef;
  date: string;
  startTime: string;
  endTime?: string;
  status: AppointmentStatus;
  notes?: string;
}

/**
 * POST /appointments body.
 * Do not send salonId, duration, or endTime — the backend owns those rules.
 */
export interface CreateAppointmentRequest {
  client: string;
  service: string;
  staff: string;
  date: string;
  startTime: string;
  notes?: string;
}

export interface UpdateAppointmentStatusRequest {
  status: AppointmentStatus;
}

export interface AppointmentListQuery {
  date?: string;
  status?: AppointmentStatus;
}
