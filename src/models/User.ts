import mongoose, { Schema, Document } from 'mongoose';

export enum Role {
  OWNER = 'OWNER',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
  STAFF = 'STAFF'
}

export interface IUser extends Document {
  name: string;
  email?: string;
  password?: string;
  image?: string;
  role: Role;
  designation?: string;
  standard?: string;
  grade?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, sparse: true },
  password: { type: String },
  image: { type: String },
  role: { type: String, enum: Object.values(Role), default: Role.STUDENT },
  designation: { type: String },
  standard: { type: String },
  grade: { type: String },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
