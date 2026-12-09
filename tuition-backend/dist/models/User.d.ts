import mongoose, { Document } from 'mongoose';
export type FeePaymentType = 'LUMP_SUM' | 'MONTHLY' | 'QUARTERLY';
export type AuthProvider = 'local' | 'google' | 'both';
export interface IUser extends Document {
    name: string;
    email: string;
    passwordHash?: string;
    designation?: string;
    hourlyRate?: number;
    studentDetails?: {
        feePaymentType?: FeePaymentType;
        parentContact?: string;
    };
    isActive: boolean;
    verified: boolean;
    googleId?: string;
    avatar?: string;
    authProvider: AuthProvider;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IUser, {}, {}, {}, Document<unknown, {}, IUser, {}, mongoose.DefaultSchemaOptions> & IUser & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IUser>;
export default _default;
//# sourceMappingURL=User.d.ts.map