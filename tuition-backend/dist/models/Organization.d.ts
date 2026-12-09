import mongoose, { Document } from 'mongoose';
export interface IOrganization extends Document {
    name: string;
    ownerId: mongoose.Types.ObjectId;
    description?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IOrganization, {}, {}, {}, Document<unknown, {}, IOrganization, {}, mongoose.DefaultSchemaOptions> & IOrganization & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IOrganization>;
export default _default;
//# sourceMappingURL=Organization.d.ts.map