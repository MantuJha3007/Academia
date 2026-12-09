import mongoose, { Document } from 'mongoose';
export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export interface IEnrollmentRequest extends Document {
    userId: mongoose.Types.ObjectId;
    batchId: mongoose.Types.ObjectId;
    role: 'TEACHER' | 'STUDENT';
    status: RequestStatus;
    inviteCode: string;
    message?: string;
    reviewedBy?: mongoose.Types.ObjectId;
    reviewedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IEnrollmentRequest, {}, {}, {}, Document<unknown, {}, IEnrollmentRequest, {}, mongoose.DefaultSchemaOptions> & IEnrollmentRequest & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IEnrollmentRequest>;
export default _default;
//# sourceMappingURL=EnrollmentRequest.d.ts.map