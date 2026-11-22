import mongoose, { Document, Schema } from 'mongoose';

export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface IEnrollmentRequest extends Document {
  userId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  role: 'TEACHER' | 'STUDENT';
  status: RequestStatus;
  inviteCode: string;
  message?: string;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const enrollmentRequestSchema = new Schema<IEnrollmentRequest>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    role: { type: String, enum: ['TEACHER', 'STUDENT'], required: true },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
    inviteCode: { type: String, required: true, uppercase: true, trim: true },
    message: { type: String, trim: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

// Prevent duplicate pending requests for the same user + batch
enrollmentRequestSchema.index(
  { userId: 1, batchId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'PENDING' },
  }
);
enrollmentRequestSchema.index({ batchId: 1, status: 1 });

export default mongoose.model<IEnrollmentRequest>('EnrollmentRequest', enrollmentRequestSchema);
