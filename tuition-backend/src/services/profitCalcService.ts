import mongoose from 'mongoose';
import Fee from '../models/Fee';
import Batch from '../models/Batch';
import Enrollment from '../models/Enrollment';
import { IUser } from '../models/User';
import { calculatePayroll } from './payrollService';
import { getMonthBounds } from '../utils/dateUtils';

export interface ProfitReport {
  year: number;
  month: number;
  feesCollected: number;
  totalPayroll: number;
  netProfit: number;
  teacherBreakdown: Array<{
    teacherId: string;
    teacherName: string;
    grossPay: number;
  }>;
}

/**
 * Net Monthly Profit = Fees Collected (that month) − Teacher Payouts
 * Scoped to the batches belonging to an organization (or a given list of batchIds).
 */
export const calculateMonthlyProfit = async (
  year: number,
  month: number,
  orgId?: string,
  overrideBatchIds?: mongoose.Types.ObjectId[]
): Promise<ProfitReport> => {
  const { start, end } = getMonthBounds(year, month);

  let batchIds: mongoose.Types.ObjectId[] = overrideBatchIds || [];
  if (orgId) {
    const orgBatches = await Batch.find({ organizationId: orgId }).select('_id');
    batchIds = orgBatches.map((b) => b._id);
  }

  // Fees collected this month (PAID status, paidOn within month, scoped to org batches)
  const paidFees = await Fee.find({
    batchId: { $in: batchIds },
    status: 'PAID',
    paidOn: { $gte: start, $lte: end },
  });
  const feesCollected = paidFees.reduce((sum, f) => sum + f.amount, 0);

  // Deduplicate active teachers enrolled in this organization's batches
  const teacherEnrollments = await Enrollment.find({
    batchId: { $in: batchIds },
    role: 'TEACHER',
    status: 'ACTIVE',
  }).populate('userId', 'name isActive');

  const teacherMap = new Map<string, IUser>();
  for (const enrollment of teacherEnrollments) {
    const user = enrollment.userId as unknown as IUser | null;
    if (user && user.isActive) {
      teacherMap.set(user._id.toString(), user);
    }
  }

  let totalPayroll = 0;
  const teacherBreakdown: ProfitReport['teacherBreakdown'] = [];

  for (const teacher of teacherMap.values()) {
    const payroll = await calculatePayroll(teacher._id.toString(), year, month, batchIds);
    if (payroll) {
      totalPayroll += payroll.grossPay;
      teacherBreakdown.push({
        teacherId: payroll.teacherId,
        teacherName: payroll.teacherName,
        grossPay: payroll.grossPay,
      });
    }
  }

  return {
    year,
    month,
    feesCollected,
    totalPayroll,
    netProfit: feesCollected - totalPayroll,
    teacherBreakdown,
  };
};
