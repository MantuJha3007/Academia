import mongoose, { Document } from 'mongoose';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export interface ILeave extends Document {
    teacherId: mongoose.Types.ObjectId;
    date: Date;
    reason: string;
    status: LeaveStatus;
    approvedBy?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<ILeave, {}, {}, {}, Document<unknown, {}, ILeave, {}, mongoose.DefaultSchemaOptions> & ILeave & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, ILeave>;
export default _default;
//# sourceMappingURL=Leave.d.ts.map