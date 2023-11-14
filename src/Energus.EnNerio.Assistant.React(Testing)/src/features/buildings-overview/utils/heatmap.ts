import { BuildingSummaries } from '../types';

/**
 * Get cell styling based on consumption value for heatmap
 */
export function getCellStyle(
  value: number | undefined,
  building: string,
  monthIndex: number,
  maxValue: number,
  buildingSummaries: BuildingSummaries
): string {
  if (value === undefined || value === 0) return "";

  const intensity = maxValue > 0 ? value / maxValue : 0;
  const changeInfo = buildingSummaries[building]?.changes[monthIndex];
  const isSignificantIncrease = changeInfo?.isSignificant || false;

  let baseStyle = "";
  if (intensity > 0.8) baseStyle = "bg-heatmap-medium-high text-foreground";
  else if (intensity > 0.6) baseStyle = "bg-heatmap-high text-foreground";
  else if (intensity > 0.4) baseStyle = "bg-heatmap-low text-foreground";
  else if (intensity > 0.2) baseStyle = "bg-heatmap-low-medium text-foreground";
  else baseStyle = "bg-heatmap-medium text-foreground";

  if (isSignificantIncrease) {
    baseStyle += " box-border border-2 border-heatmap-alert-border";
  }

  return baseStyle;
}

/**
 * Get cell styling for delta table
 */
export function getDeltaCellStyle(
  percentDelta: number | undefined
): string {
  let cellStyle = "";
  
  if (percentDelta !== undefined) {
    if (percentDelta > 20) cellStyle = "bg-heatmap-medium-high text-foreground box-border border-2 border-heatmap-alert-border";
    else if (percentDelta > 0) cellStyle = "bg-heatmap-high text-foreground";
    else if (percentDelta < -20) cellStyle = "bg-heatmap-medium text-foreground";
    else if (percentDelta < 0) cellStyle = "bg-heatmap-low-medium text-foreground";
  }
  
  return cellStyle;
}

/**
 * Calculate degree days for a specific month
 */
export function getDegreeDaysForMonth(monthIndex: number): number {
  const degreeDaysMap: Record<number, number> = {
    0: 320, 1: 285, 2: 210, 3: 135, 4: 75, 5: -45,
    6: -95, 7: -85, 8: 20, 9: 110, 10: 245, 11: 290
  };
  return degreeDaysMap[monthIndex] || 0;
}
