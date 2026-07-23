export type UserRole = 'OWNER' | 'TEACHER' | 'STUDENT';
export type FeePaymentType = 'LUMP_SUM' | 'MONTHLY' | 'QUARTERLY';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  designation?: string;
  hourlyRate?: number;
  isActive: boolean;
  studentDetails?: {
    batchId?: string;
    feePaymentType?: FeePaymentType;
    parentContact?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  designation?: string;
}
