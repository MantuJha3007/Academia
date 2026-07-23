import mongoose, { Document, Schema } from 'mongoose';

export interface ILectureLog extends Document {
  teacherId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  topicTaught: string;
  startTime: Date;
  endTime?: Date;
  durationMinutes?: number;
  createdAt: Date;
  updatedAt: Date;
}

const lectureLogSchema = new Schema<ILectureLog>(
  {
    teacherId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    topicTaught: { type: String, required: true, trim: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    durationMinutes: { type: Number },
  },
  { timestamps: true }
);

lectureLogSchema.index({ teacherId: 1, startTime: -1 });
lectureLogSchema.index({ batchId: 1, startTime: -1 });

export default mongoose.model<ILectureLog>('LectureLog', lectureLogSchema);
