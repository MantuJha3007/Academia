import mongoose, { Document, Schema } from 'mongoose';

export type UserRole = 'OWNER' | 'TEACHER' | 'STUDENT';
export type FeePaymentType = 'LUMP_SUM' | 'MONTHLY' | 'QUARTERLY';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  designation?: string;
  hourlyRate?: number;
  studentDetails?: {
    batchId?: mongoose.Types.ObjectId;
    feePaymentType?: FeePaymentType;
    parentContact?: string;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['OWNER', 'TEACHER', 'STUDENT'], required: true },
    designation: { type: String },
    hourlyRate: { type: Number, min: 0 },
    studentDetails: {
      batchId: { type: Schema.Types.ObjectId, ref: 'Batch' },
      feePaymentType: { type: String, enum: ['LUMP_SUM', 'MONTHLY', 'QUARTERLY'] },
      parentContact: { type: String },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);


export default mongoose.model<IUser>('User', userSchema);
