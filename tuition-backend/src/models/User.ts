import mongoose, { Document, Schema } from 'mongoose';

export type UserRole = 'OWNER' | 'TEACHER' | 'STUDENT';
export type FeePaymentType = 'LUMP_SUM' | 'MONTHLY' | 'QUARTERLY';
export type AuthProvider = 'local' | 'google' | 'both';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash?: string;
  role?: UserRole;
  designation?: string;
  hourlyRate?: number;
  studentDetails?: {
    feePaymentType?: FeePaymentType;
    parentContact?: string;
  };
  isActive: boolean;
  verified: boolean;
  googleId?: string;
  avatar?: string;
  authProvider: AuthProvider;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String },
    role: { type: String, enum: ['OWNER', 'TEACHER', 'STUDENT'] },
    designation: { type: String },
    hourlyRate: { type: Number, min: 0 },
    studentDetails: {
      feePaymentType: { type: String, enum: ['LUMP_SUM', 'MONTHLY', 'QUARTERLY'] },
      parentContact: { type: String },
    },
    isActive: { type: Boolean, default: true },
    verified: { type: Boolean, default: false },
    googleId: { type: String, unique: true, sparse: true },
    avatar: { type: String },
    authProvider: { type: String, enum: ['local', 'google', 'both'], default: 'local' },
  },
  { timestamps: true }
);

userSchema.index({ email: 1 });

export default mongoose.model<IUser>('User', userSchema);
