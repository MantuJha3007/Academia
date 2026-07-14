import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from './User';
import { IClass } from './Class';

export interface IReview extends Document {
  rating: number;
  comment?: string;
  classId: mongoose.Types.ObjectId | IClass;
  reviewerId: mongoose.Types.ObjectId | IUser;
  reviewedId: mongoose.Types.ObjectId | IUser;
  createdAt: Date;
}

const ReviewSchema: Schema = new Schema({
  rating: { type: Number, required: true },
  comment: { type: String },
  classId: { type: Schema.Types.ObjectId, ref: 'Class', required: true },
  reviewerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  reviewedId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema);
