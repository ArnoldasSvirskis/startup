import { EnergyPowerImportedResponse, EnergyDataType } from '@/types/energy-api';
import { MonthlyConsumptionResponse } from '@/types/monthly-consumption-api';
import { PortfolioConsumptionData } from '../types';
import { isHeatingEnergy } from './energyUnitFormatters';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

interface MonthlyAggregation {
  totalKwh: number;
  heatingDD: number;
  coolingDD: number;
}

/**
 * Aggregates consumption data by month from either API depending on energy type
 * For electricity: uses energy-power-imported-data API
 * For heating: uses monthly-consumption API  
 */
function aggregateConsumptionByMonth(
  consumptionData: EnergyPowerImportedResponse | MonthlyConsumptionResponse | undefined,
  energyDataType: EnergyDataType,
  selectedBuildingId: string | null,
  currentYear: number,
  currentMonth: number,
  year: number,
  isHeatingEnergy: boolean = false
): Record<number, MonthlyAggregation> {
  const monthlyData: Record<number, MonthlyAggregation> = {};

  if (!consumptionData) return monthlyData;

  // For heating energy, data comes directly as array from monthly-consumption API
  // For electricity, data comes from energy-power-imported-data API with different structure
  let dataSource;
  
  if (isHeatingEnergy) {
    // monthly-consumption API returns array directly
    dataSource = Array.isArray(consumptionData) ? consumptionData : [];
  } else {
    // energy-power-imported-data API returns object with arrays
    const electricityData = consumptionData as EnergyPowerImportedResponse;
    dataSource = 
      energyDataType === 'working' ? electricityData.fullYearMonthlyWorkingHoursEnergyData :
      energyDataType === 'nonWorking' ? electricityData.fullYearMonthlyNonWorkingHoursEnergyData :
      electricityData.fullYearMonthlyEnergyData;
  }

  if (!dataSource) return monthlyData;

  dataSource.forEach(building => {
    if (selectedBuildingId && building.objectId.toString() !== selectedBuildingId) {
      return;
    }

    if (!building.objectAnalyticsDataList || !Array.isArray(building.objectAnalyticsDataList)) {
      return;
    }

    building.objectAnalyticsDataList.forEach(dataPoint => {
      const date = new Date(dataPoint.date);
      const month = date.getMonth();

      if (!monthlyData[month]) {
        monthlyData[month] = { totalKwh: 0, heatingDD: 0, coolingDD: 0 };
      }

      // Only add consumption data - degree days come from separate API (or same API for heating)
      monthlyData[month].totalKwh += dataPoint.consumption.totalKwh;
    });
  });

  return monthlyData;
}

/**
 * Aggregates degree days data by month from the monthly-consumption API
 */
function aggregateDegreeDaysByMonth(
  degreeDaysData: MonthlyConsumptionResponse | undefined,
  selectedBuildingId: string | null
): Record<number, { heatingDD: number; coolingDD: number }> {
  const monthlyData: Record<number, { heatingDD: number; coolingDD: number }> = {};

  if (!degreeDaysData) return monthlyData;

  degreeDaysData.forEach(building => {
    if (selectedBuildingId && building.objectId.toString() !== selectedBuildingId) {
      return;
    }

    if (!building.objectAnalyticsDataList || !Array.isArray(building.objectAnalyticsDataList)) {
      return;
    }

    building.objectAnalyticsDataList.forEach(dataPoint => {
      const date = new Date(dataPoint.date);
      const month = date.getMonth();

      if (!monthlyData[month]) {
        monthlyData[month] = { heatingDD: 0, coolingDD: 0 };
      }

      // Safely access degree days data
      if (dataPoint.degreeDays) {
        monthlyData[month].heatingDD += dataPoint.degreeDays.heatingDegreeDays;
        monthlyData[month].coolingDD += dataPoint.degreeDays.coolingDegreeDays;
      }
    });
  });

  return monthlyData;
}

/**
 * Merges consumption and degree days data into portfolio format
 * Handles both electricity (dual-API) and heating energy (single API) cases
 */
export function mergePortfolioData(
  consumptionData: EnergyPowerImportedResponse | MonthlyConsumptionResponse | undefined,
  degreeDaysData: MonthlyConsumptionResponse | undefined,
  year: number,
  energyDataType: EnergyDataType,
  selectedBuildingId: string | null,
  isHeatingEnergy: boolean = false
): PortfolioConsumptionData[] {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const consumptionByMonth = aggregateConsumptionByMonth(
    consumptionData,
    energyDataType,
    selectedBuildingId,
    currentYear,
    currentMonth,
    year,
    isHeatingEnergy
  );

  if (isHeatingEnergy) {
    console.log('=== Heating Energy Debug ===');
    console.log('Raw consumption by month:', JSON.stringify(consumptionByMonth, null, 2));
    console.log('Year:', year, 'Selected Building:', selectedBuildingId || 'All Buildings');
  }

  const degreeDaysByMonth = aggregateDegreeDaysByMonth(
    degreeDaysData,
    selectedBuildingId
  );

  // Merge the two datasets
  const mergedData: Record<number, MonthlyAggregation> = {};
  
  // Start with consumption data
  Object.entries(consumptionByMonth).forEach(([monthKey, data]) => {
    const month = parseInt(monthKey);
    mergedData[month] = { ...data };
  });

  // Add degree days data
  Object.entries(degreeDaysByMonth).forEach(([monthKey, data]) => {
    const month = parseInt(monthKey);
    if (!mergedData[month]) {
      mergedData[month] = { totalKwh: 0, heatingDD: 0, coolingDD: 0 };
    }
    mergedData[month].heatingDD = data.heatingDD;
    mergedData[month].coolingDD = data.coolingDD;
  });

  // Convert to array format, filtering for fully closed months only
  const portfolioData: PortfolioConsumptionData[] = [];
  
  Object.keys(mergedData).forEach(monthKey => {
    const month = parseInt(monthKey);
    const data = mergedData[month];
    
    const isFullyClosed = year < currentYear || (year === currentYear && month < currentMonth);

    if (data.totalKwh > 0 && isFullyClosed) {
      portfolioData.push({
        month: MONTH_NAMES[month],
        // Heating energy API returns MWh, electricity returns kWh
        consumption: isHeatingEnergy ? data.totalKwh : data.totalKwh / 1000,
        heatingDegreeDays: data.heatingDD,
        coolingDegreeDays: data.coolingDD,
      });
    }
  });

  if (isHeatingEnergy) {
    console.log('Final portfolio data (MWh):', portfolioData);
    console.log('===========================');
  }

  return portfolioData;
}
