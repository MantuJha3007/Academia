import mongoose, { Document, Schema } from 'mongoose';

export type FeeStatus = 'PENDING' | 'PAID';
export type PaymentMode = 'CASH' | 'UPI' | 'BANK_TRANSFER';

export interface IFee extends Document {
  studentId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  amount: number;
  dueDate: Date;
  status: FeeStatus;
  paymentMode?: PaymentMode;
  paidOn?: Date;
  installmentNumber?: number;
  createdAt: Date;
  updatedAt: Date;
}

const feeSchema = new Schema<IFee>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    amount: { type: Number, required: true, min: 0 },
    dueDate: { type: Date, required: true },
    status: { type: String, enum: ['PENDING', 'PAID'], default: 'PENDING' },
    paymentMode: { type: String, enum: ['CASH', 'UPI', 'BANK_TRANSFER'] },
    paidOn: { type: Date },
    installmentNumber: { type: Number },
  },
  { timestamps: true }
);

feeSchema.index({ studentId: 1, status: 1 });
feeSchema.index({ batchId: 1, dueDate: 1 });

export default mongoose.model<IFee>('Fee', feeSchema);
