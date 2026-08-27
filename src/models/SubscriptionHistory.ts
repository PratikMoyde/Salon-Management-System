import { Schema, model, type HydratedDocument, type InferSchemaType, type Types } from 'mongoose';
import { SUBSCRIPTION_HISTORY_ACTIONS } from '../types/enums.js';

const subscriptionHistorySchema = new Schema(
  {
    salonId: { type: Schema.Types.ObjectId, ref: 'Salon', required: true, index: true },
    planId: { type: Schema.Types.ObjectId, ref: 'Plan', required: true },
    action: { type: String, enum: SUBSCRIPTION_HISTORY_ACTIONS, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    performedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    notes: { type: String, default: '' },
  },
  { timestamps: true },
);

subscriptionHistorySchema.index({ salonId: 1, createdAt: -1 });

export type SubscriptionHistory = InferSchemaType<typeof subscriptionHistorySchema> & {
  _id: Types.ObjectId;
};
export type SubscriptionHistoryDocument = HydratedDocument<SubscriptionHistory>;

export const SubscriptionHistoryModel = model('SubscriptionHistory', subscriptionHistorySchema);
