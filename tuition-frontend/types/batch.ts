export interface TimetableSlot {
  day: string;
  startTime: string;
  endTime: string;
  _id?: string;
}

export interface Batch {
  _id: string;
  name: string;
  standard: string;
  subject: string;
  teacherId?: {
    _id: string;
    name: string;
    email: string;
    designation?: string;
  } | string;
  totalCourseFee: number;
  timetable: TimetableSlot[];
  createdAt: string;
  updatedAt: string;
}
