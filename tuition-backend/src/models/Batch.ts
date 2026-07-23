import mongoose, { Document, Schema } from 'mongoose';

interface ITimetableSlot {
  day: string;
  startTime: string;
  endTime: string;
}

export interface IBatch extends Document {
  name: string;
  standard: string;
  subject: string;
  teacherId?: mongoose.Types.ObjectId;
  totalCourseFee: number;
  timetable: ITimetableSlot[];
  createdAt: Date;
  updatedAt: Date;
}

const batchSchema = new Schema<IBatch>(
  {
    name: { type: String, required: true, trim: true },
    standard: { type: String, required: true },
    subject: { type: String, required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: 'User' },
    totalCourseFee: { type: Number, required: true, min: 0 },
    timetable: [
      {
        day: { type: String, required: true },
        startTime: { type: String, required: true },
        endTime: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model<IBatch>('Batch', batchSchema);
