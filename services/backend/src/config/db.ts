import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { memStore } from './memDb';

dotenv.config();

export let isInMemoryDB = false;

export const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI;

  if (uri && uri.trim() !== '') {
    try {
      console.log('Connecting to MongoDB Atlas at:', uri.split('@')[1] ? `...@${uri.split('@')[1]}` : 'remote URI');
      await mongoose.connect(uri);
      console.log('✅ Connected to MongoDB Atlas successfully');
      isInMemoryDB = false;
      return;
    } catch (atlasErr) {
      console.warn('⚠️ MongoDB Atlas connection failed, falling back to In-Memory Document Store:', atlasErr);
    }
  }

  // Active in-memory document engine
  console.log('⚡ Initializing VoltShare In-Memory Document Store for local development...');
  isInMemoryDB = true;
  bindInMemoryAdapters();
  console.log('✅ In-Memory Document Store ready with 2dsphere simulation & relation populators.');
};

export const closeDB = async (): Promise<void> => {
  if (!isInMemoryDB) {
    await mongoose.disconnect();
  }
};

function bindInMemoryAdapters() {
  const modelBindings = [
    { name: 'User', col: memStore.users },
    { name: 'Vehicle', col: memStore.vehicles },
    { name: 'Charger', col: memStore.chargers },
    { name: 'Booking', col: memStore.bookings },
    { name: 'Transaction', col: memStore.transactions },
    { name: 'Review', col: memStore.reviews },
    { name: 'Notification', col: memStore.notifications },
    { name: 'Payout', col: memStore.payouts },
    { name: 'AdminSettings', col: memStore.adminsettings },
  ];

  for (const { name, col } of modelBindings) {
    let modelObj: any;
    try {
      modelObj = mongoose.model(name);
    } catch {
      continue;
    }

    if (!modelObj) continue;

    // Override static query methods
    modelObj.find = function (query: any) {
      return col.find(query);
    };

    modelObj.findOne = function (query: any) {
      return col.findOne(query);
    };

    modelObj.findById = function (id: any) {
      return col.findById(id);
    };

    modelObj.countDocuments = function (query: any) {
      return col.countDocuments(query);
    };

    modelObj.create = function (data: any) {
      return col.create(data);
    };

    modelObj.updateMany = function (query: any, update: any) {
      return col.updateMany(query, update);
    };

    modelObj.findByIdAndUpdate = function (id: any, update: any) {
      return col.findByIdAndUpdate(id, update);
    };

    modelObj.findOneAndUpdate = function (query: any, update: any) {
      return col.findOneAndUpdate(query, update);
    };

    modelObj.findByIdAndDelete = function (id: any) {
      return col.findByIdAndDelete(id);
    };

    modelObj.deleteMany = function (query: any) {
      return col.deleteMany(query);
    };

    // Override prototype.save for instances created with `new Model(data)`
    const originalSave = modelObj.prototype.save;
    modelObj.prototype.save = async function () {
      if (isInMemoryDB) {
        if (!this._id) {
          this._id = col.generateId();
        }
        const plain = this.toObject ? this.toObject() : { ...this };
        const savedDoc = await col.create(plain);
        Object.assign(this, savedDoc);
        return this;
      }
      return originalSave.apply(this);
    };
  }
}
