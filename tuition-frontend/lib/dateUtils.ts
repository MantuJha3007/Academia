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
 * Format a date string in Indian locale
 */
export const formatDate = (dateStr: string): string => {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
};
