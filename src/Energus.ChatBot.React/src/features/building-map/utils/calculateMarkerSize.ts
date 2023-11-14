/**
 * Calculate marker radius based on consumption value
 * Uses logarithmic scale for better visual distribution
 */
export function calculateMarkerRadius(consumption: number, minConsumption: number, maxConsumption: number): number {
  if (consumption === 0 || maxConsumption === 0) return 8;
  
  // Logarithmic scale for better visual distribution
  const minRadius = 8;
  const maxRadius = 50;
  
  // Normalize consumption to 0-1 range
  const normalized = (Math.log(consumption + 1) - Math.log(minConsumption + 1)) / 
                     (Math.log(maxConsumption + 1) - Math.log(minConsumption + 1));
  
  return minRadius + (maxRadius - minRadius) * normalized;
}

/**
 * Get color based on consumption intensity
 */
export function getConsumptionColor(consumption: number, maxConsumption: number): string {
  const intensity = consumption / maxConsumption;
  
  if (intensity > 0.75) return '#ef4444'; // High consumption - red
  if (intensity > 0.5) return '#f59e0b'; // Medium-high - orange
  if (intensity > 0.25) return '#eab308'; // Medium - yellow
  return '#22c55e'; // Low consumption - green
}
