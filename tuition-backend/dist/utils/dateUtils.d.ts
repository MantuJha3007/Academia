/**
 * Returns an array of Date objects representing due dates.
 * @param startDate - First due date
 * @param count - Number of dues to generate
 * @param intervalMonths - Months between each due (1 = monthly, 3 = quarterly)
 */
export declare const generateDueDates: (startDate: Date, count: number, intervalMonths: number) => Date[];
/**
 * Returns a week string label: "YYYY-MM-Wn"
 */
export declare const getWeekLabel: (date?: Date) => string;
/**
 * Returns start and end of a given month
 */
export declare const getMonthBounds: (year: number, month: number) => {
    start: Date;
    end: Date;
};
//# sourceMappingURL=dateUtils.d.ts.map