import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from './User';

export enum FeeType {
  MONTHLY = 'MONTHLY',
  LUMP_SUM = 'LUMP_SUM'
}

export enum PaymentMethod {
  ONLINE = 'ONLINE',
  CASH = 'CASH'
}

export interface IFee extends Document {
  amount: number;
  feeType: FeeType;
  paymentMethod?: PaymentMethod;
  isPaid: boolean;
  dueDate?: Date;
  paidDate?: Date;
  studentId: mongoose.Types.ObjectId | IUser;
  createdAt: Date;
  updatedAt: Date;
}

const FeeSchema: Schema = new Schema({
  amount: { type: Number, required: true },
  feeType: { type: String, enum: Object.values(FeeType), required: true },
  paymentMethod: { type: String, enum: Object.values(PaymentMethod) },
  isPaid: { type: Boolean, default: false },
  dueDate: { type: Date },
  paidDate: { type: Date },
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export default mongoose.models.Fee || mongoose.model<IFee>('Fee', FeeSchema);
