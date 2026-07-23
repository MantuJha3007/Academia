import mongoose, { Document, Schema } from 'mongoose';

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ILeave extends Document {
  teacherId: mongoose.Types.ObjectId;
  date: Date;
  reason: string;
  status: LeaveStatus;
  approvedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const leaveSchema = new Schema<ILeave>(
  {
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: Date, required: true },
    reason: { type: String, required: true, trim: true },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

leaveSchema.index({ teacherId: 1, date: -1 });

export default mongoose.model<ILeave>('Leave', leaveSchema);
