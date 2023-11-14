/**
 * Format a number for display
 */
export function formatNumber(value: number | undefined, decimals: number = 0): string {
  if (value === undefined || !isFinite(value)) return "-";
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}

/**
 * Format large numbers with k/M suffixes
 */
export function formatValue(value: number): string {
  if (value === 0) return "0";
  if (value < 1000) return value.toFixed(0);
  if (value < 1000000) return `${(value / 1000).toFixed(1)}k`;
  return `${(value / 1000000).toFixed(1)}M`;
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(decimals)}%`;
}

/**
 * Format kWh value
 */
export function formatKwh(value: number | undefined): string {
  return formatNumber(value, 0);
}
