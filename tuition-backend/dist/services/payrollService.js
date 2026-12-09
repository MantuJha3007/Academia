"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculatePayroll = void 0;
const LectureLog_1 = __importDefault(require("../models/LectureLog"));
const User_1 = __importDefault(require("../models/User"));
const dateUtils_1 = require("../utils/dateUtils");
/**
 * Calculates payroll for a teacher in a given month.
 * Sums all lecture durations × hourly rate.
 * When `batchIds` is provided, scopes lecture logs strictly to those batches (multi-tenant).
 */
const calculatePayroll = async (teacherId, year, month, batchIds) => {
    const teacher = await User_1.default.findById(teacherId);
    if (!teacher || !teacher.isActive)
        return null;
    const { start, end } = (0, dateUtils_1.getMonthBounds)(year, month);
    const filter = {
        teacherId,
        startTime: { $gte: start, $lte: end },
        endTime: { $exists: true },
    };
    if (batchIds) {
        filter.batchId = { $in: batchIds };
    }
    const lectures = await LectureLog_1.default.find(filter);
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
exports.calculatePayroll = calculatePayroll;
//# sourceMappingURL=payrollService.js.map