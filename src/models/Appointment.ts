import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from 'mongoose';
import { APPOINTMENT_STATUSES, TIME_HH_MM_REGEX } from '../types/enums.js';

const hhmm = {
  type: String,
  required: true,
  validate: {
    validator: (v: string) => TIME_HH_MM_REGEX.test(v),
    message: 'Time must be HH:mm',
  },
};

const appointmentSchema = new Schema(
  {
    salonId: { type: Schema.Types.ObjectId, ref: 'Salon', required: true, index: true },
    client: { type: Schema.Types.ObjectId, ref: 'Client', required: true },
    service: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    staff: { type: Schema.Types.ObjectId, ref: 'Staff', required: true },
    /** Calendar date (UTC midnight of the intended local day is acceptable for Task 1) */
    date: { type: Date, required: true, index: true },
    startTime: hhmm,
    endTime: hhmm,
    status: {
      type: String,
      enum: APPOINTMENT_STATUSES,
      default: 'PENDING',
      index: true,
    },
    notes: { type: String, default: '' },
  },
  { timestamps: true },
);

appointmentSchema.index({ salonId: 1, staff: 1, date: 1, startTime: 1 });

export type Appointment = InferSchemaType<typeof appointmentSchema> & { _id: Types.ObjectId };
export type AppointmentDocument = HydratedDocument<Appointment>;

export const AppointmentModel = model('Appointment', appointmentSchema);
