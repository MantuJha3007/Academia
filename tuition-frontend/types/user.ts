export type FeePaymentType = 'LUMP_SUM' | 'MONTHLY' | 'QUARTERLY';
export type AuthProvider = 'local' | 'google' | 'both';
export type EnrollmentRole = 'TEACHER' | 'STUDENT';
export type EnrollmentStatus = 'ACTIVE' | 'REMOVED';
export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AuthUser {
  id: string;
  _id?: string;
  name: string;
  email: string;
  avatar?: string;
  authProvider: AuthProvider;
  designation?: string;
  hourlyRate?: number;
  verified: boolean;
  studentDetails?: {
    feePaymentType?: FeePaymentType;
    parentContact?: string;
  };
}

export interface Organization {
  _id: string;
  name: string;
  ownerId: string;
  description?: string;
  isActive: boolean;
  batchCount?: number;
  pendingRequestsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface PopulatedBatchSummary {
  _id: string;
  name: string;
  subject: string;
  standard: string;
  totalCourseFee?: number;
  organizationId?: {
    _id: string;
    name: string;
  } | string;
}

export interface Enrollment {
  _id: string;
  userId: string | AuthUser;
  batchId: string | PopulatedBatchSummary;
  role: EnrollmentRole;
  status: EnrollmentStatus;
  joinedAt: string;
}

export interface EnrollmentRequest {
  _id: string;
  userId: string | {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
    designation?: string;
  };
  batchId: string | PopulatedBatchSummary;
  role: EnrollmentRole;
  status: RequestStatus;
  inviteCode: string;
  message?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface OrgMemberUser {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  designation?: string;
  hourlyRate?: number;
  isActive: boolean;
  studentDetails?: {
    feePaymentType?: FeePaymentType;
    parentContact?: string;
  };
  enrollments: Array<{
    enrollmentId: string;
    batch: {
      _id: string;
      name: string;
      subject: string;
      standard: string;
    };
    role: EnrollmentRole;
    joinedAt: string;
  }>;
}
