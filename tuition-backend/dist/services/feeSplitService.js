"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.splitFee = void 0;
const dateUtils_1 = require("../utils/dateUtils");
/**
 * Splits a total course fee into installment dues based on the payment type.
 * - LUMP_SUM: Single payment due immediately
 * - MONTHLY: Spread across the course duration in months
 * - QUARTERLY: Split into quarters
 */
const splitFee = (totalFee, type, startDate, durationMonths = 12) => {
    switch (type) {
        case 'LUMP_SUM': {
            return [{ amount: totalFee, dueDate: startDate, installmentNumber: 1 }];
        }
        case 'MONTHLY': {
            const baseAmount = Math.floor(totalFee / durationMonths);
            const remainder = totalFee - baseAmount * durationMonths;
            const dates = (0, dateUtils_1.generateDueDates)(startDate, durationMonths, 1);
            return dates.map((dueDate, i) => ({
                amount: i === 0 ? baseAmount + remainder : baseAmount, // put remainder in first
                dueDate,
                installmentNumber: i + 1,
            }));
        }
        case 'QUARTERLY': {
            const quarters = Math.ceil(durationMonths / 3);
            const baseAmount = Math.floor(totalFee / quarters);
            const remainder = totalFee - baseAmount * quarters;
            const dates = (0, dateUtils_1.generateDueDates)(startDate, quarters, 3);
            return dates.map((dueDate, i) => ({
                amount: i === 0 ? baseAmount + remainder : baseAmount,
                dueDate,
                installmentNumber: i + 1,
            }));
        }
    }
};
exports.splitFee = splitFee;
//# sourceMappingURL=feeSplitService.js.map