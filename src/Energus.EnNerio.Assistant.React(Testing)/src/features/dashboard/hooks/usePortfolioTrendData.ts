import { useMemo } from 'react';
import { useEnergyPowerImportedQuery } from '@/hooks/useEnergyPowerImportedQuery';
import { MonthlyTrendData } from '../types';
import { getCurrentYear, getMonthName, calculatePercentageChange } from '../utils/dashboardCalculations';

interface UsePortfolioTrendDataParams {
  customerId: number;
}

export function usePortfolioTrendData({ customerId }: UsePortfolioTrendDataParams) {
  const currentYear = getCurrentYear();

  const { data: currentYearData, isLoading: isLoadingCurrent } = useEnergyPowerImportedQuery({
    customerId,
    year: currentYear,
  });

  const { data: previousYearData, isLoading: isLoadingPrevious } = useEnergyPowerImportedQuery({
    customerId,
    year: currentYear - 1,
  });

  const trendData = useMemo((): MonthlyTrendData[] => {
    if (!currentYearData || !previousYearData) return [];
    if (!currentYearData.fullYearMonthlyEnergyData || !previousYearData.fullYearMonthlyEnergyData) return [];
    if (!Array.isArray(currentYearData.fullYearMonthlyEnergyData) || !Array.isArray(previousYearData.fullYearMonthlyEnergyData)) return [];

    const data: MonthlyTrendData[] = [];

    // Show all 12 months of current year vs same 12 months of previous year
    for (let monthIndex = 0; monthIndex < 12; monthIndex++) {
      // Aggregate current year month data
      const currentMonthTotal = currentYearData.fullYearMonthlyEnergyData.reduce((sum, building) => {
        const monthData = building.objectAnalyticsDataList.find(d => {
          const date = new Date(d.date);
          return date.getMonth() === monthIndex && date.getFullYear() === currentYear;
        });
        return sum + (monthData?.consumption.totalKwh || 0);
      }, 0);

      // Aggregate previous year same month data
      const previousMonthTotal = previousYearData.fullYearMonthlyEnergyData.reduce((sum, building) => {
        const monthData = building.objectAnalyticsDataList.find(d => {
          const date = new Date(d.date);
          return date.getMonth() === monthIndex && date.getFullYear() === currentYear - 1;
        });
        return sum + (monthData?.consumption.totalKwh || 0);
      }, 0);

      const percentageChange = calculatePercentageChange(currentMonthTotal, previousMonthTotal);
      const hasSignificantChange = Math.abs(percentageChange) > 10;

      data.push({
        month: getMonthName(monthIndex),
        currentYear: currentMonthTotal,
        previousYear: previousMonthTotal,
        percentageChange,
        hasSignificantChange,
      });
    }

    return data;
  }, [currentYearData, previousYearData, currentYear]);

  return {
    trendData,
    isLoading: isLoadingCurrent || isLoadingPrevious,
    currentYear,
    previousYear: currentYear - 1,
  };
}
