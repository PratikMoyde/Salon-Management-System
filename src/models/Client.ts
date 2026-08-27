import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from 'mongoose';

const clientSchema = new Schema(
  {
    salonId: { type: Schema.Types.ObjectId, ref: 'Salon', required: true, index: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true, default: '' },
    notes: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

clientSchema.index({ salonId: 1, phone: 1 });

export type Client = InferSchemaType<typeof clientSchema> & { _id: Types.ObjectId };
export type ClientDocument = HydratedDocument<Client>;

export const ClientModel = model('Client', clientSchema);
