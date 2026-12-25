import mongoose, { Schema, Document } from 'mongoose';

export interface IBookingDocument extends Document {
  bookingCode: string;
  borrowerId: mongoose.Types.ObjectId;
  hostId: mongoose.Types.ObjectId;
  chargerId: mongoose.Types.ObjectId;
  vehicleId?: mongoose.Types.ObjectId;
  vehicleDetails?: {
    make: string;
    model: string;
    licensePlate: string;
  };
  bookingDate: string; // YYYY-MM-DD
  startTime: string;   // HH:mm
  endTime: string;     // HH:mm
  durationHours: number;
  estimatedKwh: number;
  pricePerKwh: number;
  subtotal: number;
  platformCommission: number;
  hostEarnings: number;
  grossAmount: number;
  status: 'PENDING' | 'ACCEPTED' | 'CONFIRMED' | 'COMPLETED' | 'REJECTED' | 'CANCELLED' | 'EXPIRED';
  paymentStatus: 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
  paymentMethod?: string;
  transactionId?: string;
  exactLocationRevealed: boolean;
  rejectionReason?: string;
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBookingDocument>(
  {
    bookingCode: { type: String, required: true, unique: true, index: true },
    borrowerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    hostId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    chargerId: { type: Schema.Types.ObjectId, ref: 'Charger', required: true, index: true },
    vehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle' },
    vehicleDetails: {
      make: { type: String },
      model: { type: String },
      licensePlate: { type: String },
    },
    bookingDate: { type: String, required: true, index: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    durationHours: { type: Number, required: true },
    estimatedKwh: { type: Number, required: true },
    pricePerKwh: { type: Number, required: true },
    subtotal: { type: Number, required: true },
    platformCommission: { type: Number, required: true },
    hostEarnings: { type: Number, required: true },
    grossAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['PENDING', 'ACCEPTED', 'CONFIRMED', 'COMPLETED', 'REJECTED', 'CANCELLED', 'EXPIRED'],
      default: 'PENDING',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'],
      default: 'PENDING',
      index: true,
    },
    paymentMethod: { type: String, default: 'Razorpay' },
    transactionId: { type: String },
    exactLocationRevealed: { type: Boolean, default: false },
    rejectionReason: { type: String, default: '' },
    cancellationReason: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Booking = mongoose.model<IBookingDocument>('Booking', BookingSchema);
