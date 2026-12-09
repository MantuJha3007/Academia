import mongoose from 'mongoose';
export interface TeacherPayroll {
    teacherId: string;
    teacherName: string;
    hourlyRate: number;
    totalMinutes: number;
    totalHours: number;
    grossPay: number;
    month: number;
    year: number;
}
/**
 * Calculates payroll for a teacher in a given month.
 * Sums all lecture durations × hourly rate.
 * When `batchIds` is provided, scopes lecture logs strictly to those batches (multi-tenant).
 */
export declare const calculatePayroll: (teacherId: string, year: number, month: number, batchIds?: mongoose.Types.ObjectId[]) => Promise<TeacherPayroll | null>;
//# sourceMappingURL=payrollService.d.ts.map