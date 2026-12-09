import mongoose, { Document } from 'mongoose';
export type EnrollmentRole = 'TEACHER' | 'STUDENT';
export type EnrollmentStatus = 'ACTIVE' | 'REMOVED';
export interface IEnrollment extends Document {
    userId: mongoose.Types.ObjectId;
    batchId: mongoose.Types.ObjectId;
    role: EnrollmentRole;
    status: EnrollmentStatus;
    joinedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IEnrollment, {}, {}, {}, Document<unknown, {}, IEnrollment, {}, mongoose.DefaultSchemaOptions> & IEnrollment & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IEnrollment>;
export default _default;
//# sourceMappingURL=Enrollment.d.ts.map