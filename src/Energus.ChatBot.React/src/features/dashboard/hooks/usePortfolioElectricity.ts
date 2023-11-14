import { useMemo } from 'react';
import { useEnergyPowerImportedQuery } from '@/hooks/useEnergyPowerImportedQuery';
import { getCurrentYear, getCurrentMonth } from '../utils/dashboardCalculations';
import { TrendType } from '@/core/types/common';

interface UsePortfolioElectricityParams {
  customerId: number;
}

export function usePortfolioElectricity({ customerId }: UsePortfolioElectricityParams) {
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

  const metric = useMemo(() => {
    if (!currentYearData || !previousYearData ||
        !currentYearData.fullYearMonthlyEnergyData || 
        !previousYearData.fullYearMonthlyEnergyData ||
        !Array.isArray(currentYearData.fullYearMonthlyEnergyData) ||
        !Array.isArray(previousYearData.fullYearMonthlyEnergyData)) {
      return {
        currentMonthMWh: 0,
        previousMonthMWh: 0,
        percentageChange: 0,
        trendType: 'flat' as const,
      };
    }

    if (!currentYearData?.fullYearMonthlyEnergyData || !previousYearData?.fullYearMonthlyEnergyData) {
      return {
        currentMonthMWh: 0,
        previousMonthMWh: 0,
        percentageChange: 0,
        trendType: 'flat' as const,
      };
    }

    const currentMonthTotal = currentYearData.fullYearMonthlyEnergyData.reduce((sum, building) => {
      const monthData = building.objectAnalyticsDataList.find(d => {
        const date = new Date(d.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      });
      return sum + (monthData?.consumption.totalKwh || 0);
    }, 0);

    const previousMonthTotal = previousYearData.fullYearMonthlyEnergyData.reduce((sum, building) => {
      const monthData = building.objectAnalyticsDataList.find(d => {
        const date = new Date(d.date);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear - 1;
      });
      return sum + (monthData?.consumption.totalKwh || 0);
    }, 0);

    const currentMonthMWh = currentMonthTotal / 1000;
    const previousMonthMWh = previousMonthTotal / 1000;

    const percentageChange = previousMonthMWh > 0
      ? ((currentMonthMWh - previousMonthMWh) / previousMonthMWh) * 100
      : 0;

    const trendType: TrendType = percentageChange > 1 ? 'up' : percentageChange < -1 ? 'down' : 'flat';

    return {
      currentMonthMWh,
      previousMonthMWh,
      percentageChange,
      trendType,
    };
  }, [currentYearData, previousYearData, currentMonth, currentYear]);

  return {
    metric,
    isLoading: isLoadingCurrent || isLoadingPrevious,
  };
}
