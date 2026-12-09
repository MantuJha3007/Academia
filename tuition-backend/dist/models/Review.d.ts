import mongoose, { Document } from 'mongoose';
export interface IReview extends Document {
    studentId: mongoose.Types.ObjectId;
    teacherId: mongoose.Types.ObjectId;
    rating: number;
    comment?: string;
    period: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IReview, {}, {}, {}, Document<unknown, {}, IReview, {}, mongoose.DefaultSchemaOptions> & IReview & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IReview>;
export default _default;
//# sourceMappingURL=Review.d.ts.map