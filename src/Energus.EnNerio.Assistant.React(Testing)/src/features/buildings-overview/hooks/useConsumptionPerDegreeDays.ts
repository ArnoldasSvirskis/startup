import { useMemo } from 'react';
import { useMonthlyConsumptionQuery } from '@/hooks/useMonthlyConsumptionQuery';
import { usePreviousYearData } from './usePreviousYearData';
import { ConsumptionPerDDMetric } from '../types';

interface UseConsumptionPerDegreeDaysParams {
  customerId: number;
  year: number;
  selectedMonth: number;
  energyFunctionalType?: string;
}

export function useConsumptionPerDegreeDays({ 
  customerId, 
  year, 
  selectedMonth,
  energyFunctionalType = 'EnergyPowerImported'
}: UseConsumptionPerDegreeDaysParams) {
  const from = `${year}-01-01`;
  const to = `${year}-12-31`;

  const { data, isLoading, error } = useMonthlyConsumptionQuery({
    customerId,
    from,
    to,
    energyFunctionalType,
  });

  const { previousData, isLoadingPrevious } = usePreviousYearData({ 
    customerId, 
    year,
    energyFunctionalType 
  });

  // Compute available months from API data
  const availableMonths = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return [];
    }

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    const monthsWithData = new Set<number>();
    
    data.forEach(building => {
      if (building.objectAnalyticsDataList && Array.isArray(building.objectAnalyticsDataList)) {
        building.objectAnalyticsDataList.forEach(dataPoint => {
          const itemDate = new Date(dataPoint.date);
          monthsWithData.add(itemDate.getMonth());
        });
      }
    });

    return Array.from(monthsWithData)
      .sort((a, b) => a - b)
      .map(monthIndex => ({ index: monthIndex, name: monthNames[monthIndex] }));
  }, [data]);

  const { consumptionPerDD, maxPerDD, consumptionPerDDPrevious } = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return { consumptionPerDD: [], maxPerDD: 0, consumptionPerDDPrevious: [] };
    }

    const metrics: ConsumptionPerDDMetric[] = [];
    const previousMetrics: ConsumptionPerDDMetric[] = [];

    // Process current year data
    data.forEach(building => {
      if (!building.objectAnalyticsDataList || !Array.isArray(building.objectAnalyticsDataList)) {
        return;
      }

      // Find data for the selected month
      const monthDataPoint = building.objectAnalyticsDataList.find(dataPoint => {
        const itemDate = new Date(dataPoint.date);
        return itemDate.getMonth() === selectedMonth;
      });

      // Only add if we have data for this month and the efficiency metric exists
      if (monthDataPoint && monthDataPoint.efficiency && monthDataPoint.efficiency.kwhPerTotalDegreeDays > 0) {
        metrics.push({
          building: building.objectName,
          consumption: monthDataPoint.consumption.totalKwh,
          degreeDays: monthDataPoint.degreeDays.totalDegreeDays,
          perDD: monthDataPoint.efficiency.kwhPerTotalDegreeDays,
        });
      }
    });

    // Process previous year data
    if (previousData && Array.isArray(previousData)) {
      previousData.forEach(building => {
        if (!building.objectAnalyticsDataList || !Array.isArray(building.objectAnalyticsDataList)) {
          return;
        }

        const monthDataPoint = building.objectAnalyticsDataList.find(dataPoint => {
          const itemDate = new Date(dataPoint.date);
          return itemDate.getMonth() === selectedMonth;
        });

        if (monthDataPoint && monthDataPoint.efficiency && monthDataPoint.efficiency.kwhPerTotalDegreeDays > 0) {
          previousMetrics.push({
            building: building.objectName,
            consumption: monthDataPoint.consumption.totalKwh,
            degreeDays: monthDataPoint.degreeDays.totalDegreeDays,
            perDD: monthDataPoint.efficiency.kwhPerTotalDegreeDays,
          });
        }
      });
    }

    // Sort by perDD descending
    metrics.sort((a, b) => b.perDD - a.perDD);
    previousMetrics.sort((a, b) => b.perDD - a.perDD);

    // Find max from both years
    const currentMax = metrics.length > 0 ? Math.max(...metrics.map(m => m.perDD)) : 0;
    const previousMax = previousMetrics.length > 0 ? Math.max(...previousMetrics.map(m => m.perDD)) : 0;
    const max = Math.max(currentMax, previousMax);

    return {
      consumptionPerDD: metrics,
      maxPerDD: max,
      consumptionPerDDPrevious: previousMetrics,
    };
  }, [data, previousData, selectedMonth]);

  return {
    consumptionPerDD,
    maxPerDD,
    consumptionPerDDPrevious,
    availableMonths,
    isLoading: isLoading || isLoadingPrevious,
    error,
  };
}
