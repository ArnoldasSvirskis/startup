import { useMemo } from 'react';
import { BuildingMonthlyData, DeltaData, MonthInfo } from '../types';
import { useEnergyPowerImportedQuery } from '@/hooks/useEnergyPowerImportedQuery';
import { useMonthlyConsumptionQuery } from '@/hooks/useMonthlyConsumptionQuery';
import { transformEnergyDataForHeatmap } from '../utils/transformEnergyData';
import { EnergyDataType } from '@/types/energy-api';

/**
 * Calculate actual year-over-year percentage deltas
 * Compares same month across different years (e.g., Jan 2025 vs Jan 2024)
 * Supports both electricity (via energy-power-imported-data) and heating (via monthly-consumption)
 */
export function useActualYearOverYearDeltas(
  currentYearData: BuildingMonthlyData,
  buildings: string[],
  selectedYear: string,
  availableMonths: MonthInfo[],
  energyDataType: EnergyDataType,
  energyFunctionalType: string = 'EnergyPowerImported'
): { deltas: DeltaData; isLoading: boolean } {
  const currentYear = parseInt(selectedYear);
  const prevYear = currentYear - 1;
  
  const isHeatingEnergy = energyFunctionalType === 'HeatingEnergyConsumption';
  
  // Fetch previous year data - electricity
  const { data: prevYearEnergyData, isLoading: isLoadingElectricity } = useEnergyPowerImportedQuery({
    customerId: 75,
    year: prevYear,
    energyFunctionalType,
    enabled: !isHeatingEnergy
  });
  
  // Fetch previous year data - heating
  const { data: prevYearHeatingData, isLoading: isLoadingHeating } = useMonthlyConsumptionQuery({
    customerId: 75,
    from: `${prevYear}-01-01`,
    to: `${prevYear}-12-31`,
    energyFunctionalType,
    enabled: isHeatingEnergy
  });

  const isLoading = isHeatingEnergy ? isLoadingHeating : isLoadingElectricity;

  const deltas = useMemo(() => {
    const prevYearData = isHeatingEnergy ? prevYearHeatingData : prevYearEnergyData;
    
    if (!prevYearData) {
      return {};
    }

    // Transform previous year data
    let dataSource;
    
    if (isHeatingEnergy) {
      // monthly-consumption API returns array directly
      dataSource = Array.isArray(prevYearData) ? prevYearData : [];
    } else {
      // energy-power-imported-data API returns object with arrays
      const electricityData = prevYearData as typeof prevYearEnergyData;
      if (!electricityData) return {};
      
      dataSource = 
        energyDataType === 'working' ? electricityData.fullYearMonthlyWorkingHoursEnergyData :
        energyDataType === 'nonWorking' ? electricityData.fullYearMonthlyNonWorkingHoursEnergyData :
        electricityData.fullYearMonthlyEnergyData;
    }

    if (!dataSource || !Array.isArray(dataSource) || dataSource.length === 0) {
      return {};
    }

    const prevYearTransformed = transformEnergyDataForHeatmap(dataSource);
    const prevYearByBuilding = prevYearTransformed.filteredData;
    
    const result: DeltaData = {};
    buildings.forEach(building => {
      result[building] = {};
      
      availableMonths.forEach(({ index: monthIndex }) => {
        const currentValue = currentYearData[building]?.[monthIndex];
        const prevYearValue = prevYearByBuilding[building]?.[monthIndex];
        
        // Only calculate if both values exist and both are > 0 (skip when no sensor data)
        if (currentValue !== undefined && prevYearValue !== undefined && currentValue > 0 && prevYearValue > 0) {
          const delta = ((currentValue - prevYearValue) / prevYearValue) * 100;
          result[building][monthIndex] = delta;
        }
      });
    });
    
    return result;
  }, [buildings, currentYearData, prevYearEnergyData, prevYearHeatingData, energyDataType, availableMonths, isHeatingEnergy]);

  return { deltas, isLoading };
}

/**
 * Calculate actual year-over-year kWh deltas
 * Compares same month across different years (e.g., Jan 2025 vs Jan 2024)
 * Supports both electricity (via energy-power-imported-data) and heating (via monthly-consumption)
 */
export function useActualYearOverYearKwhDeltas(
  currentYearData: BuildingMonthlyData,
  buildings: string[],
  selectedYear: string,
  availableMonths: MonthInfo[],
  energyDataType: EnergyDataType,
  energyFunctionalType: string = 'EnergyPowerImported'
): { deltas: DeltaData; isLoading: boolean } {
  const currentYear = parseInt(selectedYear);
  const prevYear = currentYear - 1;
  
  const isHeatingEnergy = energyFunctionalType === 'HeatingEnergyConsumption';
  
  // Fetch previous year data - electricity
  const { data: prevYearEnergyData, isLoading: isLoadingElectricity } = useEnergyPowerImportedQuery({
    customerId: 75,
    year: prevYear,
    energyFunctionalType,
    enabled: !isHeatingEnergy
  });
  
  // Fetch previous year data - heating
  const { data: prevYearHeatingData, isLoading: isLoadingHeating } = useMonthlyConsumptionQuery({
    customerId: 75,
    from: `${prevYear}-01-01`,
    to: `${prevYear}-12-31`,
    energyFunctionalType,
    enabled: isHeatingEnergy
  });

  const isLoading = isHeatingEnergy ? isLoadingHeating : isLoadingElectricity;

  const deltas = useMemo(() => {
    const prevYearData = isHeatingEnergy ? prevYearHeatingData : prevYearEnergyData;
    
    if (!prevYearData) {
      return {};
    }

    // Transform previous year data
    let dataSource;
    
    if (isHeatingEnergy) {
      // monthly-consumption API returns array directly
      dataSource = Array.isArray(prevYearData) ? prevYearData : [];
    } else {
      // energy-power-imported-data API returns object with arrays
      const electricityData = prevYearData as typeof prevYearEnergyData;
      if (!electricityData) return {};
      
      dataSource = 
        energyDataType === 'working' ? electricityData.fullYearMonthlyWorkingHoursEnergyData :
        energyDataType === 'nonWorking' ? electricityData.fullYearMonthlyNonWorkingHoursEnergyData :
        electricityData.fullYearMonthlyEnergyData;
    }

    if (!dataSource || !Array.isArray(dataSource) || dataSource.length === 0) {
      return {};
    }

    const prevYearTransformed = transformEnergyDataForHeatmap(dataSource);
    const prevYearByBuilding = prevYearTransformed.filteredData;
    
    const result: DeltaData = {};
    buildings.forEach(building => {
      result[building] = {};
      
      availableMonths.forEach(({ index: monthIndex }) => {
        const currentValue = currentYearData[building]?.[monthIndex];
        const prevYearValue = prevYearByBuilding[building]?.[monthIndex];
        
        // Only calculate if both values exist and both are > 0 (skip when no sensor data)
        if (currentValue !== undefined && prevYearValue !== undefined && currentValue > 0 && prevYearValue > 0) {
          const delta = currentValue - prevYearValue;
          result[building][monthIndex] = delta;
        }
      });
    });
    
    return result;
  }, [buildings, currentYearData, prevYearEnergyData, prevYearHeatingData, energyDataType, availableMonths, isHeatingEnergy]);

  return { deltas, isLoading };
}
