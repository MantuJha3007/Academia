import Fee from '../models/Fee';
import User from '../models/User';
import { calculatePayroll } from './payrollService';
import { getMonthBounds } from '../utils/dateUtils';

export interface ProfitReport {
  year: number;
  month: number;
  feesCollected: number;
  totalPayroll: number;
  netProfit: number;
  teacherBreakdown: Array<{
    teacherName: string;
    grossPay: number;
  }>;
}

/**
 * Net Monthly Profit = Fees Collected (that month) − Teacher Payouts
 */
export const calculateMonthlyProfit = async (
  year: number,
  month: number
): Promise<ProfitReport> => {
  const { start, end } = getMonthBounds(year, month);

  // Fees collected this month (PAID status, paidOn within month)
  const paidFees = await Fee.find({
    status: 'PAID',
    paidOn: { $gte: start, $lte: end },
  });
  const feesCollected = paidFees.reduce((sum, f) => sum + f.amount, 0);

  // All teachers
  const teachers = await User.find({ role: 'TEACHER', isActive: true });

  let totalPayroll = 0;
  const teacherBreakdown: ProfitReport['teacherBreakdown'] = [];

  for (const teacher of teachers) {
    const payroll = await calculatePayroll(teacher._id.toString(), year, month);
    if (payroll) {
      totalPayroll += payroll.grossPay;
      teacherBreakdown.push({ teacherName: payroll.teacherName, grossPay: payroll.grossPay });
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
