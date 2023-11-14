import { useMemo } from 'react';
import { useMonthlyConsumptionQuery } from '@/hooks/useMonthlyConsumptionQuery';
import { getCurrentYear, getCurrentMonth } from '../utils/dashboardCalculations';
import { TrendType } from '@/core/types/common';

interface UseWeatherNormalizedParams {
  customerId: number;
}

export function useWeatherNormalized({ customerId }: UseWeatherNormalizedParams) {
  const currentYear = getCurrentYear();
  const currentMonth = getCurrentMonth();

  const targetDate = new Date(currentYear, currentMonth, 1);
  const from = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-01`;
  const to = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0).getDate()}`;

  const prevTargetDate = new Date(currentYear - 1, currentMonth, 1);
  const prevFrom = `${prevTargetDate.getFullYear()}-${String(prevTargetDate.getMonth() + 1).padStart(2, '0')}-01`;
  const prevTo = `${prevTargetDate.getFullYear()}-${String(prevTargetDate.getMonth() + 1).padStart(2, '0')}-${new Date(prevTargetDate.getFullYear(), prevTargetDate.getMonth() + 1, 0).getDate()}`;

  const { data: currentData, isLoading: isLoadingCurrent } = useMonthlyConsumptionQuery({
    customerId,
    from,
    to,
  });

  const { data: previousData, isLoading: isLoadingPrevious } = useMonthlyConsumptionQuery({
    customerId,
    from: prevFrom,
    to: prevTo,
  });

  const metric = useMemo(() => {
    if (!currentData || !Array.isArray(currentData)) {
      return {
        avgKwhPerDD: 0,
        previousAvgKwhPerDD: 0,
        percentageChange: 0,
        trendType: 'flat' as const,
      };
    }

    const currentMetrics = currentData
      .map(building => {
        const monthData = building.objectAnalyticsDataList.find(d => {
          const date = new Date(d.date);
          return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        });
        return monthData?.efficiency?.kwhPerTotalDegreeDays || 0;
      })
      .filter(v => v > 0);

    const avgKwhPerDD = currentMetrics.length > 0
      ? currentMetrics.reduce((sum, val) => sum + val, 0) / currentMetrics.length
      : 0;

    const previousMetrics = previousData && Array.isArray(previousData)
      ? previousData
          .map(building => {
            const monthData = building.objectAnalyticsDataList.find(d => {
              const date = new Date(d.date);
              return date.getMonth() === currentMonth && date.getFullYear() === currentYear - 1;
            });
            return monthData?.efficiency?.kwhPerTotalDegreeDays || 0;
          })
          .filter(v => v > 0)
      : [];

    const previousAvgKwhPerDD = previousMetrics.length > 0
      ? previousMetrics.reduce((sum, val) => sum + val, 0) / previousMetrics.length
      : 0;

    const percentageChange = previousAvgKwhPerDD > 0
      ? ((avgKwhPerDD - previousAvgKwhPerDD) / previousAvgKwhPerDD) * 100
      : 0;

    const trendType: TrendType = percentageChange > 1 ? 'up' : percentageChange < -1 ? 'down' : 'flat';

    return {
      avgKwhPerDD,
      previousAvgKwhPerDD,
      percentageChange,
      trendType,
    };
  }, [currentData, previousData, currentMonth, currentYear]);

  return {
    metric,
    isLoading: isLoadingCurrent || isLoadingPrevious,
  };
}
