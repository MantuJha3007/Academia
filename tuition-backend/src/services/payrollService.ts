import LectureLog from '../models/LectureLog';
import User from '../models/User';
import mongoose from 'mongoose';
import { getMonthBounds } from '../utils/dateUtils';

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
export const calculatePayroll = async (
  teacherId: string,
  year: number,
  month: number,
  batchIds?: mongoose.Types.ObjectId[]
): Promise<TeacherPayroll | null> => {
  const teacher = await User.findById(teacherId);
  if (!teacher || !teacher.isActive) return null;

  const { start, end } = getMonthBounds(year, month);

  const filter: Record<string, unknown> = {
    teacherId,
    startTime: { $gte: start, $lte: end },
    endTime: { $exists: true },
  };

  if (batchIds) {
    filter.batchId = { $in: batchIds };
  }

  const lectures = await LectureLog.find(filter);

  const totalMinutes = lectures.reduce((sum, lec) => {
    if (lec.endTime) {
      return sum + (lec.endTime.getTime() - lec.startTime.getTime()) / 60000;
    }
    return sum;
  }, 0);

  const totalHours = totalMinutes / 60;
  const hourlyRate = teacher.hourlyRate || 0;
  const grossPay = Math.round(totalHours * hourlyRate);

  return {
    teacherId,
    teacherName: teacher.name,
    hourlyRate,
    totalMinutes: Math.round(totalMinutes),
    totalHours: parseFloat(totalHours.toFixed(2)),
    grossPay,
    month,
    year,
  };
};
