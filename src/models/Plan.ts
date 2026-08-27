import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from 'mongoose';

const planSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    durationInDays: { type: Number, required: true, min: 1 },
    maxStaff: { type: Number, required: true, min: 1 },
    maxAppointments: { type: Number, required: true, min: 1 },
    features: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type Plan = InferSchemaType<typeof planSchema> & { _id: Types.ObjectId };
export type PlanDocument = HydratedDocument<Plan>;

export const PlanModel = model('Plan', planSchema);
