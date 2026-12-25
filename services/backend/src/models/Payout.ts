import mongoose, { Schema, Document } from 'mongoose';

export interface IPayoutDocument extends Document {
  hostId: mongoose.Types.ObjectId;
  amount: number;
  status: 'PENDING' | 'PROCESSED' | 'FAILED';
  requestedAt: Date;
  processedAt?: Date;
  reference?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PayoutSchema = new Schema<IPayoutDocument>(
  {
    hostId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['PENDING', 'PROCESSED', 'FAILED'],
      default: 'PENDING',
      index: true,
    },
    requestedAt: { type: Date, default: Date.now },
    processedAt: { type: Date },
    reference: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Payout = mongoose.model<IPayoutDocument>('Payout', PayoutSchema);
