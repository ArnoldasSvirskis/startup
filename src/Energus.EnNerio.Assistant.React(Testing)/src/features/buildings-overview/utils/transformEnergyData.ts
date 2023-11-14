import { EnergyPowerData } from '@/types/energy-api';
import { BuildingMonthlyData, BuildingSummaries } from '../types';

/**
 * Transform API energy data to HeatmapTable format
 */
export const transformEnergyDataForHeatmap = (
  data: EnergyPowerData[] | undefined
): { filteredData: BuildingMonthlyData; buildingSummaries: BuildingSummaries } => {
  const filteredData: BuildingMonthlyData = {};
  const buildingSummaries: BuildingSummaries = {};

  // Return empty data if input is invalid
  if (!data || !Array.isArray(data)) {
    return { filteredData, buildingSummaries };
  }

  // Filter out current month if it's not fully closed
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // JavaScript uses 0-11
  
  // Process each building
  data.forEach((building) => {
    const buildingName = building.objectName;
    
    if (!building.objectAnalyticsDataList || !Array.isArray(building.objectAnalyticsDataList)) {
      return;
    }

    // Process each analytics data point
    building.objectAnalyticsDataList.forEach((dataPoint) => {
      const date = new Date(dataPoint.date);
      const year = date.getFullYear();
      const month = date.getMonth(); // 0-11
      const kwh = dataPoint.consumption.totalKwh;

      // Skip current month if it's not fully closed
      if (year === currentYear && month === currentMonth) {
        return;
      }

      // Initialize building data if not exists
      if (!filteredData[buildingName]) {
        filteredData[buildingName] = {};
        buildingSummaries[buildingName] = {
          total: 0,
          min: Infinity,
          max: -Infinity,
          changes: {}
        };
      }

      // Store monthly data
      filteredData[buildingName][month] = kwh;

      // Update summaries
      buildingSummaries[buildingName].total += kwh;
      buildingSummaries[buildingName].min = Math.min(buildingSummaries[buildingName].min, kwh);
      buildingSummaries[buildingName].max = Math.max(buildingSummaries[buildingName].max, kwh);
    });
  });

  // Calculate monthly changes
  Object.keys(filteredData).forEach((buildingName) => {
    const months = Object.keys(filteredData[buildingName])
      .map(Number)
      .sort((a, b) => a - b);

    months.forEach((month, index) => {
      const currentValue = filteredData[buildingName][month];
      const previousValue = index > 0 ? filteredData[buildingName][months[index - 1]] : null;

      buildingSummaries[buildingName].changes[month] = {
        value: currentValue,
        change: previousValue ? ((currentValue - previousValue) / previousValue) * 100 : 0,
        isSignificant: previousValue ? Math.abs((currentValue - previousValue) / previousValue) > 0.20 : false
      };
    });
  });

  return { filteredData, buildingSummaries };
};
