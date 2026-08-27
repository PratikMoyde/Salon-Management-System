import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from 'mongoose';

const staffSchema = new Schema(
  {
    salonId: { type: Schema.Types.ObjectId, ref: 'Salon', required: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    email: { type: String, lowercase: true, trim: true, default: '' },
    /** Optional link to a login User */
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    specialties: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

staffSchema.index({ salonId: 1, name: 1 });

export type Staff = InferSchemaType<typeof staffSchema> & { _id: Types.ObjectId };
export type StaffDocument = HydratedDocument<Staff>;

export const StaffModel = model('Staff', staffSchema);
