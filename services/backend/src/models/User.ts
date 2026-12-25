import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUserDocument extends Document {
  name: string;
  email: string;
  password?: string;
  role: 'BORROWER' | 'CHARGER_GIVER' | 'SUPER_ADMIN';
  activeRole?: 'BORROWER' | 'CHARGER_GIVER' | 'SUPER_ADMIN';
  roles?: ('BORROWER' | 'CHARGER_GIVER' | 'SUPER_ADMIN')[];
  phoneNumber?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const UserSchema = new Schema<IUserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['BORROWER', 'CHARGER_GIVER', 'SUPER_ADMIN'],
      default: 'BORROWER',
      index: true,
    },
    activeRole: {
      type: String,
      enum: ['BORROWER', 'CHARGER_GIVER', 'SUPER_ADMIN'],
      default: 'BORROWER',
    },
    roles: {
      type: [String],
      enum: ['BORROWER', 'CHARGER_GIVER', 'SUPER_ADMIN'],
      default: ['BORROWER', 'CHARGER_GIVER'],
    },
    phoneNumber: { type: String, default: '' },
    avatarUrl: { type: String, default: '' },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err: any) {
    next(err);
  }
});

UserSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model<IUserDocument>('User', UserSchema);
