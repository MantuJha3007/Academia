import mongoose, { Document, Schema } from 'mongoose';

export type LoginMethod = 'local' | 'google';

export interface ISession extends Document {
  userId: mongoose.Types.ObjectId;
  refreshTokenHash: string;
  ip: string;
  userAgent: string;
  loginMethod: LoginMethod;
  revoked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    refreshTokenHash: { type: String, required: true },
    ip: { type: String, required: true },
    userAgent: { type: String, required: true },
    loginMethod: { type: String, enum: ['local', 'google'], required: true },
    revoked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

sessionSchema.index({ userId: 1, revoked: 1 });
sessionSchema.index({ refreshTokenHash: 1 });

export default mongoose.model<ISession>('Session', sessionSchema);
