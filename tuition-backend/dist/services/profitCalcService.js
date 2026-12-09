"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateMonthlyProfit = void 0;
const Fee_1 = __importDefault(require("../models/Fee"));
const Batch_1 = __importDefault(require("../models/Batch"));
const Enrollment_1 = __importDefault(require("../models/Enrollment"));
const payrollService_1 = require("./payrollService");
const dateUtils_1 = require("../utils/dateUtils");
/**
 * Net Monthly Profit = Fees Collected (that month) − Teacher Payouts
 * Scoped to the batches belonging to an organization (or a given list of batchIds).
 */
const calculateMonthlyProfit = async (year, month, orgId, overrideBatchIds) => {
    const { start, end } = (0, dateUtils_1.getMonthBounds)(year, month);
    let batchIds = overrideBatchIds || [];
    if (orgId) {
        const orgBatches = await Batch_1.default.find({ organizationId: orgId }).select('_id');
        batchIds = orgBatches.map((b) => b._id);
    }
    // Fees collected this month (PAID status, paidOn within month, scoped to org batches)
    const paidFees = await Fee_1.default.find({
        batchId: { $in: batchIds },
        status: 'PAID',
        paidOn: { $gte: start, $lte: end },
    });
    const feesCollected = paidFees.reduce((sum, f) => sum + f.amount, 0);
    // Deduplicate active teachers enrolled in this organization's batches
    const teacherEnrollments = await Enrollment_1.default.find({
        batchId: { $in: batchIds },
        role: 'TEACHER',
        status: 'ACTIVE',
    }).populate('userId', 'name isActive');
    const teacherMap = new Map();
    for (const enrollment of teacherEnrollments) {
        const user = enrollment.userId;
        if (user && user.isActive) {
            teacherMap.set(user._id.toString(), user);
        }
    }
    let totalPayroll = 0;
    const teacherBreakdown = [];
    for (const teacher of teacherMap.values()) {
        const payroll = await (0, payrollService_1.calculatePayroll)(teacher._id.toString(), year, month, batchIds);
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
exports.calculateMonthlyProfit = calculateMonthlyProfit;
//# sourceMappingURL=profitCalcService.js.map