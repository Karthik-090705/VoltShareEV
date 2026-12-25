import mongoose, { Schema, Document } from 'mongoose';

export interface ITransactionDocument extends Document {
  transactionId: string;
  bookingId: mongoose.Types.ObjectId;
  payerId: mongoose.Types.ObjectId;
  payeeId: mongoose.Types.ObjectId;
  chargerId: mongoose.Types.ObjectId;
  grossAmount: number;
  platformCommission: number;
  hostEarnings: number;
  paymentMethod: string;
  gateway: string;
  gatewayOrderId?: string;
  gatewayPaymentId?: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransactionDocument>(
  {
    transactionId: { type: String, required: true, unique: true, index: true },
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    payerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    payeeId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    chargerId: { type: Schema.Types.ObjectId, ref: 'Charger', required: true, index: true },
    grossAmount: { type: Number, required: true },
    platformCommission: { type: Number, required: true },
    hostEarnings: { type: Number, required: true },
    paymentMethod: { type: String, default: 'UPI / Card' },
    gateway: { type: String, default: 'RAZORPAY' },
    gatewayOrderId: { type: String },
    gatewayPaymentId: { type: String },
    status: {
      type: String,
      enum: ['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
      index: true,
    },
  },
  { timestamps: true }
);

export const Transaction = mongoose.model<ITransactionDocument>('Transaction', TransactionSchema);
