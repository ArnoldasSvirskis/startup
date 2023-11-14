/**
 * Calculate percentage change between two values
 */
export function calculatePercentageChange(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

/**
 * Check if a change is significant (>10%)
 */
export function isSignificantChange(change: number): boolean {
  return Math.abs(change) > 10;
}

/**
 * Calculate intensity for heatmap (0-1 scale)
 */
export function calculateIntensity(value: number, maxValue: number): number {
  if (maxValue === 0) return 0;
  return value / maxValue;
}

/**
 * Calculate consumption per square meter
 */
export function calculatePerM2(consumption: number, area: number): number {
  if (area === 0) return 0;
  return consumption / area;
}

/**
 * Calculate consumption per degree day
 */
export function calculatePerDD(consumption: number, degreeDays: number): number {
  if (degreeDays === 0) return 0;
  return consumption / Math.abs(degreeDays);
}
