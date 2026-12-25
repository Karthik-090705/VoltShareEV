import mongoose, { Schema, Document } from 'mongoose';

export interface IAdminSettingsDocument extends Document {
  platformCommissionRate: number; // e.g., 15 for 15%
  minimumPayoutAmount: number;
  allowInstantBooking: boolean;
  autoApproveChargers: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSettingsSchema = new Schema<IAdminSettingsDocument>(
  {
    platformCommissionRate: { type: Number, default: 15 },
    minimumPayoutAmount: { type: Number, default: 50 },
    allowInstantBooking: { type: Boolean, default: false },
    autoApproveChargers: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const AdminSettings = mongoose.model<IAdminSettingsDocument>('AdminSettings', AdminSettingsSchema);
