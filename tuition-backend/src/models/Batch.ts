import mongoose, { Document, Schema } from 'mongoose';

export interface ITimetableSlot {
  day: string;
  startTime: string;
  endTime: string;
}

export interface IBatch extends Document {
  organizationId: mongoose.Types.ObjectId;
  name: string;
  standard: string;
  subject: string;
  totalCourseFee: number;
  timetable: ITimetableSlot[];
  inviteCode: string;
  inviteCodeActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const batchSchema = new Schema<IBatch>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    name: { type: String, required: true, trim: true },
    standard: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    totalCourseFee: { type: Number, required: true, min: 0 },
    timetable: [
      {
        day: { type: String, required: true },
        startTime: { type: String, required: true },
        endTime: { type: String, required: true },
      },
    ],
    inviteCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    inviteCodeActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

batchSchema.index({ organizationId: 1 });
batchSchema.index({ inviteCode: 1 }, { unique: true });

export default mongoose.model<IBatch>('Batch', batchSchema);
