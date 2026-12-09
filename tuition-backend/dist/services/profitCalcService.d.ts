import mongoose from 'mongoose';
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
export declare const calculateMonthlyProfit: (year: number, month: number, orgId?: string, overrideBatchIds?: mongoose.Types.ObjectId[]) => Promise<ProfitReport>;
//# sourceMappingURL=profitCalcService.d.ts.map