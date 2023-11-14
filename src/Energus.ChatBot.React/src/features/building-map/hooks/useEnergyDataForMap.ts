import { useMemo } from 'react';
import { useEnergyPowerImportedQuery } from '@/hooks/useEnergyPowerImportedQuery';
import { BuildingConsumption } from '../types';

interface UseEnergyDataForMapParams {
  customerId: number;
  year: number;
}

export function useEnergyDataForMap({ 
  customerId, 
  year
}: UseEnergyDataForMapParams) {
  const { data: energyData, isLoading, error } = useEnergyPowerImportedQuery({
    customerId,
    year
  });

  const hasAnyEnergy = useMemo(() => {
    return !!energyData && (
      (energyData.fullYearMonthlyEnergyData?.length ?? 0) > 0 ||
      (energyData.fullYearMonthlyWorkingHoursEnergyData?.length ?? 0) > 0 ||
      (energyData.fullYearMonthlyNonWorkingHoursEnergyData?.length ?? 0) > 0
    );
  }, [energyData]);

  const consumptionByBuilding = useMemo(() => {
    if (!hasAnyEnergy) return null;

    // Choose best available energy dataset
    const buildings = (energyData.fullYearMonthlyEnergyData?.length
      ? energyData.fullYearMonthlyEnergyData
      : [
          ...(energyData.fullYearMonthlyWorkingHoursEnergyData || []),
          ...(energyData.fullYearMonthlyNonWorkingHoursEnergyData || []),
        ]) as typeof energyData.fullYearMonthlyEnergyData;

    if (buildings.length === 0) return null;

    // Filter out current month if it's not fully closed
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-11
    
    // Calculate total consumption per building
    const consumptionMap = new Map<string, BuildingConsumption>();
    
    buildings.forEach((building) => {
      const id = String(building.objectId).trim();
      const address = building.objectName?.trim() || 'Unknown';
      
      if (!building.objectAnalyticsDataList || !Array.isArray(building.objectAnalyticsDataList)) {
        return;
      }

      let totalConsumption = 0;
      
      building.objectAnalyticsDataList.forEach((dataPoint) => {
        const date = new Date(dataPoint.date);
        const year = date.getFullYear();
        const month = date.getMonth();
        
        // Skip current month if it's not fully closed
        if (year === currentYear && month === currentMonth) {
          return;
        }
        
        totalConsumption += dataPoint.consumption.totalKwh;
      });
      
      const current = consumptionMap.get(id)?.consumption || 0;
      consumptionMap.set(id, { address, consumption: current + totalConsumption });
    });

    return consumptionMap;
  }, [energyData, hasAnyEnergy]);

  const consumptionRange = useMemo(() => {
    if (!consumptionByBuilding) return null;

    const consumptions = Array.from(consumptionByBuilding.values()).map(v => v.consumption);
    if (consumptions.length === 0) return null;

    return {
      min: Math.min(...consumptions),
      max: Math.max(...consumptions)
    };
  }, [consumptionByBuilding]);

  const uniqueAddresses = useMemo(() => {
    if (!consumptionByBuilding) return [];
    return Array.from(consumptionByBuilding.values()).map(v => v.address);
  }, [consumptionByBuilding]);

  return {
    consumptionByBuilding,
    consumptionRange,
    uniqueAddresses,
    hasAnyEnergy,
    isLoading,
    error,
  };
}
