/**
 * Month names (short format)
 */
export const MONTH_NAMES_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

/**
 * Month names (long format)
 */
export const MONTH_NAMES_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

/**
 * Get month name (short)
 */
export function getMonthName(monthIndex: number): string {
  return MONTH_NAMES_SHORT[monthIndex] || "";
}

/**
 * Get month name (long)
 */
export function getMonthNameLong(monthIndex: number): string {
  return MONTH_NAMES_LONG[monthIndex] || "";
}

/**
 * Extract unique years from date array
 */
export function getAvailableYears(dates: Date[]): string[] {
  const years = new Set(dates.map(date => date.getFullYear().toString()));
  return Array.from(years).sort();
}
