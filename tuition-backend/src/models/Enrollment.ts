import mongoose, { Document, Schema } from 'mongoose';

export type EnrollmentRole = 'TEACHER' | 'STUDENT';
export type EnrollmentStatus = 'ACTIVE' | 'REMOVED';

export interface IEnrollment extends Document {
  userId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  role: EnrollmentRole;
  status: EnrollmentStatus;
  joinedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const enrollmentSchema = new Schema<IEnrollment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    role: { type: String, enum: ['TEACHER', 'STUDENT'], required: true },
    status: { type: String, enum: ['ACTIVE', 'REMOVED'], default: 'ACTIVE' },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// A user can only be enrolled once per batch
enrollmentSchema.index({ userId: 1, batchId: 1 }, { unique: true });
enrollmentSchema.index({ batchId: 1, role: 1, status: 1 });
enrollmentSchema.index({ userId: 1, status: 1 });

export default mongoose.model<IEnrollment>('Enrollment', enrollmentSchema);
