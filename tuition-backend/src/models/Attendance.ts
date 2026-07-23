import mongoose, { Document, Schema } from 'mongoose';

export type AttendanceStatus = 'PRESENT' | 'ABSENT';

export interface IAttendance extends Document {
  batchId: mongoose.Types.ObjectId;
  studentId: mongoose.Types.ObjectId;
  lectureLogId?: mongoose.Types.ObjectId;
  date: Date;
  status: AttendanceStatus;
  paperGiven: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const attendanceSchema = new Schema<IAttendance>(
  {
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    lectureLogId: { type: Schema.Types.ObjectId, ref: 'LectureLog' },
    date: { type: Date, required: true },
    status: { type: String, enum: ['PRESENT', 'ABSENT'], required: true },
    paperGiven: { type: Boolean, default: false },
  },
  { timestamps: true }
);

attendanceSchema.index({ batchId: 1, date: 1 });
attendanceSchema.index({ studentId: 1, date: 1 });

export default mongoose.model<IAttendance>('Attendance', attendanceSchema);
