import { useMemo } from 'react';
import { transformEnergyDataForHeatmap } from '../utils/transformEnergyData';
import { EnergyDataType } from '@/types/energy-api';
import { BuildingMonthlyData } from '../types';

interface UseHeatmapDataProps {
  energyPowerData: any;
  energyDataType: EnergyDataType;
  fallbackData: {
    filteredData: BuildingMonthlyData;
    buildingSummaries: any;
  };
  isHeatingEnergy?: boolean;
}

export function useHeatmapData({ 
  energyPowerData, 
  energyDataType, 
  fallbackData,
  isHeatingEnergy = false
}: UseHeatmapDataProps) {
  return useMemo(() => {
    if (!energyPowerData) {
      return fallbackData;
    }

    // For heating energy, data comes directly as array (from monthly-energy-data API)
    // For electricity, data comes in object with different arrays (from full-year-monthly-energy-data API)
    let dataSource;
    
    if (isHeatingEnergy) {
      // Monthly-energy-data API returns array directly
      dataSource = Array.isArray(energyPowerData) ? energyPowerData : null;
    } else {
      // Full-year-monthly-energy-data API returns object with arrays
      dataSource = 
        energyDataType === 'working' ? energyPowerData.fullYearMonthlyWorkingHoursEnergyData :
        energyDataType === 'nonWorking' ? energyPowerData.fullYearMonthlyNonWorkingHoursEnergyData :
        energyPowerData.fullYearMonthlyEnergyData;
    }

    if (!dataSource || !Array.isArray(dataSource) || dataSource.length === 0) {
      return fallbackData;
    }

    return transformEnergyDataForHeatmap(dataSource);
  }, [energyPowerData, energyDataType, fallbackData, isHeatingEnergy]);
}
