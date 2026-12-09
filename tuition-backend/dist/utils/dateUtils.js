"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMonthBounds = exports.getWeekLabel = exports.generateDueDates = void 0;
/**
 * Returns an array of Date objects representing due dates.
 * @param startDate - First due date
 * @param count - Number of dues to generate
 * @param intervalMonths - Months between each due (1 = monthly, 3 = quarterly)
 */
const generateDueDates = (startDate, count, intervalMonths) => {
    const dates = [];
    for (let i = 0; i < count; i++) {
        const d = new Date(startDate);
        d.setMonth(d.getMonth() + i * intervalMonths);
        dates.push(d);
    }
    return dates;
};
exports.generateDueDates = generateDueDates;
/**
 * Returns a week string label: "YYYY-MM-Wn"
 */
const getWeekLabel = (date = new Date()) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const week = Math.ceil(date.getDate() / 7);
    return `${year}-${month}-W${week}`;
};
exports.getWeekLabel = getWeekLabel;
/**
 * Returns start and end of a given month
 */
const getMonthBounds = (year, month) => {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    return { start, end };
};
exports.getMonthBounds = getMonthBounds;
//# sourceMappingURL=dateUtils.js.map