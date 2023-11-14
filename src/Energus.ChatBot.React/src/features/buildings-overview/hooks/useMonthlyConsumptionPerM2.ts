import { useMemo } from 'react';
import { useMonthlyConsumptionQuery } from '@/hooks/useMonthlyConsumptionQuery';
import { usePreviousYearData } from './usePreviousYearData';
import { ConsumptionMetric } from '../types';

interface UseMonthlyConsumptionPerM2Params {
  customerId: number;
  year: number;
  selectedMonth: number;
  energyFunctionalType?: string;
}

export function useMonthlyConsumptionPerM2({ 
  customerId, 
  year, 
  selectedMonth,
  energyFunctionalType = 'EnergyPowerImported'
}: UseMonthlyConsumptionPerM2Params) {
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

  const { consumptionPerM2, maxPerM2, consumptionPerM2Previous } = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return { consumptionPerM2: [], maxPerM2: 0, consumptionPerM2Previous: [] };
    }

    const metrics: ConsumptionMetric[] = [];
    const previousMetrics: ConsumptionMetric[] = [];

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
      if (monthDataPoint && monthDataPoint.efficiency && monthDataPoint.efficiency.kwhPerSquareMeter > 0) {
        metrics.push({
          building: building.objectName,
          consumption: monthDataPoint.consumption.totalKwh,
          perM2: monthDataPoint.efficiency.kwhPerSquareMeter,
          area: building.totalArea,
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

        if (monthDataPoint && monthDataPoint.efficiency && monthDataPoint.efficiency.kwhPerSquareMeter > 0) {
          previousMetrics.push({
            building: building.objectName,
            consumption: monthDataPoint.consumption.totalKwh,
            perM2: monthDataPoint.efficiency.kwhPerSquareMeter,
            area: building.totalArea,
          });
        }
      });
    }

    // Sort by perM2 descending
    metrics.sort((a, b) => b.perM2 - a.perM2);
    previousMetrics.sort((a, b) => b.perM2 - a.perM2);

    // Find max from both years
    const currentMax = metrics.length > 0 ? Math.max(...metrics.map(m => m.perM2)) : 0;
    const previousMax = previousMetrics.length > 0 ? Math.max(...previousMetrics.map(m => m.perM2)) : 0;
    const max = Math.max(currentMax, previousMax);

    return {
      consumptionPerM2: metrics,
      maxPerM2: max,
      consumptionPerM2Previous: previousMetrics,
    };
  }, [data, previousData, selectedMonth]);

  return {
    consumptionPerM2,
    maxPerM2,
    consumptionPerM2Previous,
    availableMonths,
    isLoading: isLoading || isLoadingPrevious,
    error,
  };
}
