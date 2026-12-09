import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<ILectureLog, {}, {}, {}, Document<unknown, {}, ILectureLog, {}, mongoose.DefaultSchemaOptions> & ILectureLog & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, ILectureLog>;
export default _default;
//# sourceMappingURL=LectureLog.d.ts.map