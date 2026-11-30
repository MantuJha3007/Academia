export interface TimetableSlot {
  day: string;
  startTime: string;
  endTime: string;
  _id?: string;
}

export interface Batch {
  _id: string;
  organizationId:
    | {
        _id: string;
        name: string;
        ownerId?: string;
      }
    | string;
  name: string;
  standard: string;
  subject: string;
  totalCourseFee: number;
  timetable: TimetableSlot[];
  inviteCode?: string;
  inviteCodeActive: boolean;
  teacherCount?: number;
  studentCount?: number;
  myRole?: 'OWNER' | 'TEACHER' | 'STUDENT';
  createdAt: string;
  updatedAt: string;
}

export interface BatchMemberEntry {
  enrollmentId: string;
  joinedAt: string;
  user: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
    designation?: string;
    hourlyRate?: number;
    studentDetails?: {
      feePaymentType?: 'LUMP_SUM' | 'MONTHLY' | 'QUARTERLY';
      parentContact?: string;
    };
  };
}

export interface BatchDetailResponse {
  batch: Batch;
  teachers: BatchMemberEntry[];
  students: BatchMemberEntry[];
  myRole: 'OWNER' | 'TEACHER' | 'STUDENT';
}
