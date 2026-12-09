import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<IAttendance, {}, {}, {}, Document<unknown, {}, IAttendance, {}, mongoose.DefaultSchemaOptions> & IAttendance & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IAttendance>;
export default _default;
//# sourceMappingURL=Attendance.d.ts.map