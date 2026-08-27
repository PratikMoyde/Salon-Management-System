import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from 'mongoose';
import { SUBSCRIPTION_STATUSES, TIME_HH_MM_REGEX } from '../types/enums.js';

const hhmm = {
  type: String,
  required: true,
  validate: {
    validator: (v: string) => TIME_HH_MM_REGEX.test(v),
    message: 'Time must be HH:mm',
  },
};

const salonSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, trim: true, default: '' },
    latitude: { type: Number, required: true, min: -90, max: 90 },
    longitude: { type: Number, required: true, min: -180, max: 180 },
    /** Meters — geofence radius for attendance */
    allowedRadius: { type: Number, required: true, min: 1 },
    openingHour: hhmm,
    closingHour: hhmm,
    currentPlan: { type: Schema.Types.ObjectId, ref: 'Plan', default: null },
    subscriptionStartDate: { type: Date, default: null },
    subscriptionEndDate: { type: Date, default: null },
    subscriptionStatus: {
      type: String,
      enum: SUBSCRIPTION_STATUSES,
      default: 'NONE',
      index: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type Salon = InferSchemaType<typeof salonSchema> & { _id: Types.ObjectId };
export type SalonDocument = HydratedDocument<Salon>;

export const SalonModel = model('Salon', salonSchema);
