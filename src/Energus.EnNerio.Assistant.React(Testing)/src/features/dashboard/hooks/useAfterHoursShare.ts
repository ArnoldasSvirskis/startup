import { useMemo } from 'react';
import { useEnergyPowerImportedQuery } from '@/hooks/useEnergyPowerImportedQuery';
import { getCurrentYear, getCurrentMonth } from '../utils/dashboardCalculations';
import { TrendType } from '@/core/types/common';

interface UseAfterHoursShareParams {
  customerId: number;
}

export function useAfterHoursShare({ customerId }: UseAfterHoursShareParams) {
  const currentYear = getCurrentYear();
  const currentMonth = getCurrentMonth();

  const { data: currentYearData, isLoading } = useEnergyPowerImportedQuery({
    customerId,
    year: currentYear,
  });

  const metric = useMemo(() => {
    if (!currentYearData || 
        !currentYearData.fullYearMonthlyEnergyData || 
        !currentYearData.fullYearMonthlyNonWorkingHoursEnergyData ||
        !Array.isArray(currentYearData.fullYearMonthlyEnergyData)) {
      return {
        afterHoursPercent: 0,
        previousMonthPercent: 0,
        percentagePointChange: 0,
        trendType: 'flat' as const,
      };
    }

    const calculateMonthShare = (monthIndex: number) => {
      if (!currentYearData?.fullYearMonthlyEnergyData || !currentYearData?.fullYearMonthlyNonWorkingHoursEnergyData) {
        return 0;
      }

      const fullMonthTotal = currentYearData.fullYearMonthlyEnergyData.reduce((sum, building) => {
        const monthData = building.objectAnalyticsDataList.find(d => {
          const date = new Date(d.date);
          return date.getMonth() === monthIndex && date.getFullYear() === currentYear;
        });
        return sum + (monthData?.consumption.totalKwh || 0);
      }, 0);

      const nonWorkingTotal = currentYearData.fullYearMonthlyNonWorkingHoursEnergyData.reduce((sum, building) => {
        const monthData = building.objectAnalyticsDataList.find(d => {
          const date = new Date(d.date);
          return date.getMonth() === monthIndex && date.getFullYear() === currentYear;
        });
        return sum + (monthData?.consumption.totalKwh || 0);
      }, 0);

      return fullMonthTotal > 0 ? (nonWorkingTotal / fullMonthTotal) * 100 : 0;
    };

    const afterHoursPercent = calculateMonthShare(currentMonth);
    const previousMonthIndex = currentMonth === 0 ? 11 : currentMonth - 1;
    const previousMonthPercent = calculateMonthShare(previousMonthIndex);

    const percentagePointChange = afterHoursPercent - previousMonthPercent;
    const trendType: TrendType = percentagePointChange > 0.5 ? 'up' : percentagePointChange < -0.5 ? 'down' : 'flat';

    return {
      afterHoursPercent,
      previousMonthPercent,
      percentagePointChange,
      trendType,
    };
  }, [currentYearData, currentMonth, currentYear]);

  return {
    metric,
    isLoading,
  };
}
