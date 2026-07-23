import mongoose, { Document, Schema } from 'mongoose';

export interface IReview extends Document {
  studentId: mongoose.Types.ObjectId;
  teacherId: mongoose.Types.ObjectId;
  rating: number;
  comment?: string;
  period: string; // e.g. "2026-07-W3"
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, trim: true },
    period: { type: String, required: true },
  },
  { timestamps: true }
);

// One review per student per teacher per period
reviewSchema.index({ studentId: 1, teacherId: 1, period: 1 }, { unique: true });

export default mongoose.model<IReview>('Review', reviewSchema);
