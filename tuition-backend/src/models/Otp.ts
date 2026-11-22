import mongoose, { Document, Schema } from 'mongoose';

export interface IOtp extends Document {
  email: string;
  userId: mongoose.Types.ObjectId;
  otpHash: string;
  createdAt: Date;
}

const otpSchema = new Schema<IOtp>(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    otpHash: { type: String, required: true },
  },
  { timestamps: true }
);

// TTL index: OTPs auto-delete after 10 minutes
otpSchema.index({ createdAt: 1 }, { expireAfterSeconds: 600 });
otpSchema.index({ email: 1, otpHash: 1 });

export default mongoose.model<IOtp>('Otp', otpSchema);
