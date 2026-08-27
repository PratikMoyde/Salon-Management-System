import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from 'mongoose';

const serviceSchema = new Schema(
  {
    salonId: { type: Schema.Types.ObjectId, ref: 'Salon', required: true, index: true },
    name: { type: String, required: true, trim: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

serviceSchema.index({ salonId: 1, name: 1 }, { unique: true });

export type Service = InferSchemaType<typeof serviceSchema> & { _id: Types.ObjectId };
export type ServiceDocument = HydratedDocument<Service>;

export const ServiceModel = model('Service', serviceSchema);
