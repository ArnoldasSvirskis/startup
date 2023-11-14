import { useMemo } from 'react';
import { useEnergyPowerImportedQuery } from '@/hooks/useEnergyPowerImportedQuery';
import { PortfolioYoYMetric } from '../types';
import { getCurrentMonth, getCurrentYear, calculatePercentageChange, getTrendType } from '../utils/dashboardCalculations';

interface UsePortfolioYoYMetricParams {
  customerId: number;
}

export function usePortfolioYoYMetric({ customerId }: UsePortfolioYoYMetricParams) {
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

  const metric = useMemo((): PortfolioYoYMetric | null => {
    if (!currentYearData || !previousYearData) return null;
    if (!currentYearData.fullYearMonthlyEnergyData || !previousYearData.fullYearMonthlyEnergyData) return null;

    // Calculate current year current month total
    const currentTotal = currentYearData.fullYearMonthlyEnergyData.reduce((sum, building) => {
      const monthData = building.objectAnalyticsDataList.find(
        d => new Date(d.date).getMonth() === currentMonth
      );
      return sum + (monthData?.consumption.totalKwh || 0);
    }, 0);

    // Calculate previous year same month total
    const previousTotal = previousYearData.fullYearMonthlyEnergyData.reduce((sum, building) => {
      const monthData = building.objectAnalyticsDataList.find(
        d => new Date(d.date).getMonth() === currentMonth
      );
      return sum + (monthData?.consumption.totalKwh || 0);
    }, 0);

    const percentageChange = calculatePercentageChange(currentTotal, previousTotal);
    const trendType = getTrendType(percentageChange);

    return {
      currentYearTotal: currentTotal,
      previousYearTotal: previousTotal,
      percentageChange,
      trendType,
    };
  }, [currentYearData, previousYearData, currentMonth]);

  return {
    metric,
    isLoading: isLoadingCurrent || isLoadingPrevious,
  };
}
