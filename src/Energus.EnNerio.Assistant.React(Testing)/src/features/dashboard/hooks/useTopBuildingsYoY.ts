import { useMemo } from 'react';
import { useEnergyPowerImportedQuery } from '@/hooks/useEnergyPowerImportedQuery';
import { BuildingYoYMetric } from '../types';
import { getCurrentMonth, getCurrentYear, calculatePercentageChange } from '../utils/dashboardCalculations';

interface UseTopBuildingsYoYParams {
  customerId: number;
}

export function useTopBuildingsYoY({ customerId }: UseTopBuildingsYoYParams) {
  const currentYear = getCurrentYear();
  const currentMonth = getCurrentMonth();

  const { data: currentYearData, isLoading: isLoadingCurrent } = useEnergyPowerImportedQuery({
    customerId,
    year: currentYear,
  });

  const { data: previousYearData, isLoading: isLoadingPrevious } = useEnergyPowerImportedQuery({
    customerId,
    year: currentYear - 1,
  });

  const topBuildings = useMemo((): BuildingYoYMetric[] => {
    if (!currentYearData || !previousYearData) return [];
    if (!currentYearData.fullYearMonthlyEnergyData || !previousYearData.fullYearMonthlyEnergyData) return [];

    const buildingMetrics = currentYearData.fullYearMonthlyEnergyData
      .map(building => {
        const currentMonthData = building.objectAnalyticsDataList.find(
          d => new Date(d.date).getMonth() === currentMonth
        );

        const previousBuilding = previousYearData.fullYearMonthlyEnergyData.find(
          b => b.objectId === building.objectId
        );
        const previousMonthData = previousBuilding?.objectAnalyticsDataList.find(
          d => new Date(d.date).getMonth() === currentMonth
        );

        const current = currentMonthData?.consumption.totalKwh || 0;
        const previous = previousMonthData?.consumption.totalKwh || 0;
        const change = calculatePercentageChange(current, previous);

        return {
          buildingName: building.objectName,
          currentYearValue: current,
          previousYearValue: previous,
          percentageChange: change,
        };
      })
      .filter(b => b.previousYearValue > 0) // Only include buildings with previous year data
      .sort((a, b) => Math.abs(b.percentageChange) - Math.abs(a.percentageChange))
      .slice(0, 5);

    return buildingMetrics;
  }, [currentYearData, previousYearData, currentMonth]);

  return {
    topBuildings,
    isLoading: isLoadingCurrent || isLoadingPrevious,
  };
}
