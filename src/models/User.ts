import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from 'mongoose';
import { USER_ROLES } from '../types/enums.js';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: USER_ROLES, required: true, index: true },
    /** null for SUPER_ADMIN; required for salon-scoped roles */
    salonId: { type: Schema.Types.ObjectId, ref: 'Salon', default: null, index: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type User = InferSchemaType<typeof userSchema> & { _id: Types.ObjectId };
export type UserDocument = HydratedDocument<User>;

export const UserModel = model('User', userSchema);
