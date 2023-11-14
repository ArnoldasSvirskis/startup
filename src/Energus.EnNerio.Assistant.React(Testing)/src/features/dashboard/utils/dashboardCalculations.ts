import { TrendType } from '@/core/types/common';

export function getCurrentMonth(): number {
  // Return last full calendar month (current month - 1)
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return lastMonth.getMonth();
}

export function getCurrentMonthForDisplay(): string {
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return getMonthName(lastMonth.getMonth());
}

export function getCurrentYear(): number {
  return new Date().getFullYear();
}

export function getMonthName(monthIndex: number): string {
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return monthNames[monthIndex];
}

export function calculatePercentageChange(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

export function getTrendType(change: number): TrendType {
  if (Math.abs(change) < 0.5) return 'flat';
  return change < 0 ? 'down' : 'up';
}

export function getLast12Months(): string[] {
  const months: string[] = [];
  const now = new Date();
  
  for (let i = 11; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(getMonthName(date.getMonth()));
  }
  
  return months;
}
