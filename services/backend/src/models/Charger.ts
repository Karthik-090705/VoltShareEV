import mongoose, { Schema, Document } from 'mongoose';

export interface IChargerDocument extends Document {
  name: string;
  description: string;
  hostId: mongoose.Types.ObjectId;
  photos: string[];
  address: {
    street: string; // Exact street address
    city: string;
    state: string;
    postalCode: string;
    country: string;
    neighborhood?: string;
  };
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  isPrivate: boolean; // Location privacy: exact street hidden until approved
  connectorTypes: string[];
  powerKw: number;
  pricePerKwh: number;
  parkingType: string;
  amenities: string[];
  operatingInstructions?: string;
  availabilitySchedule: {
    days: string[];
    startTime: string;
    endTime: string;
  };
  isApproved: boolean;
  isActive: boolean;
  rating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ChargerSchema = new Schema<IChargerDocument>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    hostId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    photos: [{ type: String }],
    address: {
      street: { type: String, default: '' },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, default: 'USA' },
      neighborhood: { type: String, default: '' },
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [lng, lat]
        required: true,
      },
    },
    isPrivate: { type: Boolean, default: true, index: true },
    connectorTypes: [{ type: String }],
    powerKw: { type: Number, required: true },
    pricePerKwh: { type: Number, required: true },
    parkingType: { type: String, default: 'Driveway' },
    amenities: [{ type: String }],
    operatingInstructions: { type: String, default: '' },
    availabilitySchedule: {
      days: [{ type: String }],
      startTime: { type: String, default: '07:00' },
      endTime: { type: String, default: '22:00' },
    },
    isApproved: { type: Boolean, default: true, index: true },
    isActive: { type: Boolean, default: true, index: true },
    rating: { type: Number, default: 5.0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// 2dsphere index for ultra-fast spatial search
ChargerSchema.index({ location: '2dsphere' });

export const Charger = mongoose.model<IChargerDocument>('Charger', ChargerSchema);
