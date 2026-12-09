import mongoose, { Document } from 'mongoose';
export type FeeStatus = 'PENDING' | 'PAID';
export type PaymentMode = 'CASH' | 'UPI' | 'BANK_TRANSFER';
export interface IFee extends Document {
    studentId: mongoose.Types.ObjectId;
    batchId: mongoose.Types.ObjectId;
    amount: number;
    dueDate: Date;
    status: FeeStatus;
    paymentMode?: PaymentMode;
    paidOn?: Date;
    installmentNumber?: number;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IFee, {}, {}, {}, Document<unknown, {}, IFee, {}, mongoose.DefaultSchemaOptions> & IFee & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IFee>;
export default _default;
//# sourceMappingURL=Fee.d.ts.map