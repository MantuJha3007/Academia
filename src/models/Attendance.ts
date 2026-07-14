import mongoose, { Schema, Document } from 'mongoose';
import { IUser } from './User';
import { IClass } from './Class';

export interface IAttendance extends Document {
  date: Date;
  present: boolean;
  userId: mongoose.Types.ObjectId | IUser;
  classId?: mongoose.Types.ObjectId | IClass;
}

const AttendanceSchema: Schema = new Schema({
  date: { type: Date, default: Date.now },
  present: { type: Boolean, default: false },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  classId: { type: Schema.Types.ObjectId, ref: 'Class' }
});

AttendanceSchema.index({ userId: 1, date: 1, classId: 1 }, { unique: true });

export default mongoose.models.Attendance || mongoose.model<IAttendance>('Attendance', AttendanceSchema);
