import { useMemo } from 'react';
import { transformEnergyDataForHeatmap } from '../utils/transformEnergyData';
import { EnergyDataType } from '@/types/energy-api';

interface UseAllYearsDataProps {
  energyPowerData2023: any;
  energyPowerData2024: any;
  energyPowerData2025: any;
  availableYears: string[];
  energyDataType: EnergyDataType;
  isHeatingEnergy?: boolean;
}

export function useAllYearsData({
  energyPowerData2023,
  energyPowerData2024,
  energyPowerData2025,
  availableYears,
  energyDataType,
  isHeatingEnergy = false
}: UseAllYearsDataProps) {
  return useMemo(() => {
    const result: Record<string, { filteredData: any; buildingSummaries: any }> = {};
    
    if (!Array.isArray(availableYears)) {
      return result;
    }
    
    const yearDataMap: Record<string, any> = {
      '2023': energyPowerData2023,
      '2024': energyPowerData2024,
      '2025': energyPowerData2025
    };

    availableYears.forEach(year => {
      const queryData = yearDataMap[year];
      if (!queryData) return;

      let dataSource;
      
      if (isHeatingEnergy) {
        // Monthly-energy-data API returns array directly
        dataSource = Array.isArray(queryData) ? queryData : null;
      } else {
        // Full-year-monthly-energy-data API returns object with arrays
        // Add null check before accessing properties
        if (!queryData || typeof queryData !== 'object') return;
        
        dataSource = 
          energyDataType === 'working' ? queryData.fullYearMonthlyWorkingHoursEnergyData :
          energyDataType === 'nonWorking' ? queryData.fullYearMonthlyNonWorkingHoursEnergyData :
          queryData.fullYearMonthlyEnergyData;
      }

      if (dataSource && Array.isArray(dataSource) && dataSource.length > 0) {
        result[year] = transformEnergyDataForHeatmap(dataSource);
      }
    });

    return result;
  }, [energyPowerData2023, energyPowerData2024, energyPowerData2025, availableYears, energyDataType, isHeatingEnergy]);
}
