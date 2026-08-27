import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from 'mongoose';
import { ATTENDANCE_STATUSES } from '../types/enums.js';

const attendanceSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    salonId: { type: Schema.Types.ObjectId, ref: 'Salon', required: true, index: true },
    /** Optional link when the user has a Staff profile */
    staff: { type: Schema.Types.ObjectId, ref: 'Staff', default: null, index: true },
    checkInAt: { type: Date, required: true },
    checkOutAt: { type: Date, default: null },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    /** Haversine distance from salon, meters */
    distanceMeters: { type: Number, required: true },
    status: {
      type: String,
      enum: ATTENDANCE_STATUSES,
      default: 'CHECKED_IN',
    },
  },
  { timestamps: true },
);

attendanceSchema.index({ salonId: 1, userId: 1, checkInAt: -1 });

export type Attendance = InferSchemaType<typeof attendanceSchema> & { _id: Types.ObjectId };
export type AttendanceDocument = HydratedDocument<Attendance>;

export const AttendanceModel = model('Attendance', attendanceSchema);
