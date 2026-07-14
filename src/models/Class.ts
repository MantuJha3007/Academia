import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from './User';

export interface IClass extends Document {
  topic: string;
  date: Date;
  durationMins: number;
  teacherId: mongoose.Types.ObjectId | IUser;
}

const ClassSchema: Schema = new Schema({
  topic: { type: String, required: true },
  date: { type: Date, default: Date.now },
  durationMins: { type: Number, required: true },
  teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true }
});

export default mongoose.models.Class || mongoose.model<IClass>('Class', ClassSchema);
