import mongoose, { Schema } from 'mongoose';

export interface IVehicle {
  userId: mongoose.Types.ObjectId;
  make: string;
  model: string;
  year: number;
  batteryCapacityKwh: number;
  connectorType: string;
  licensePlate: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const VehicleSchema = new Schema<IVehicle>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    make: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    batteryCapacityKwh: { type: Number, required: true },
    connectorType: {
      type: String,
      enum: ['J1772', 'CCS2', 'TYPE2', 'TESLA_NACS', 'CHADEMO', 'WALL_OUTLET'],
      required: true,
    },
    licensePlate: { type: String, required: true },
  },
  { timestamps: true }
);

export const Vehicle = mongoose.model<IVehicle>('Vehicle', VehicleSchema);
