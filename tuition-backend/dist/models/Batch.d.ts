import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<IBatch, {}, {}, {}, Document<unknown, {}, IBatch, {}, mongoose.DefaultSchemaOptions> & IBatch & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IBatch>;
export default _default;
//# sourceMappingURL=Batch.d.ts.map