/**
 * Returns an array of Date objects representing due dates.
 * @param startDate - First due date
 * @param count - Number of dues to generate
 * @param intervalMonths - Months between each due (1 = monthly, 3 = quarterly)
 */
export const generateDueDates = (
  startDate: Date,
  count: number,
  intervalMonths: number
): Date[] => {
  const dates: Date[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(startDate);
    d.setMonth(d.getMonth() + i * intervalMonths);
    dates.push(d);
  }
  return dates;
};

/**
 * Returns a week string label: "YYYY-MM-Wn"
 */
export const getWeekLabel = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const week = Math.ceil(date.getDate() / 7);
  return `${year}-${month}-W${week}`;
};

/**
 * Returns start and end of a given month
 */
export const getMonthBounds = (year: number, month: number): { start: Date; end: Date } => {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);
  return { start, end };
};
