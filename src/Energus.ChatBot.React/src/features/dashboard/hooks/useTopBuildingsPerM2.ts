import { useMemo } from 'react';
import { useMonthlyConsumptionQuery } from '@/hooks/useMonthlyConsumptionQuery';
import { BuildingPerM2Metric } from '../types';
import { getCurrentMonth, getCurrentYear } from '../utils/dashboardCalculations';

interface UseTopBuildingsPerM2Params {
  customerId: number;
}

export function useTopBuildingsPerM2({ customerId }: UseTopBuildingsPerM2Params) {
  const currentYear = getCurrentYear();
  const currentMonth = getCurrentMonth();

  // Use Monthly Consumption API like buildings overview page
  const targetDate = new Date(currentYear, currentMonth, 1);
  const from = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-01`;
  const to = `${targetDate.getFullYear()}-${String(targetDate.getMonth() + 1).padStart(2, '0')}-${new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0).getDate()}`;

  const { data: monthlyData, isLoading } = useMonthlyConsumptionQuery({
    customerId,
    from,
    to,
  });

  const topBuildings = useMemo((): BuildingPerM2Metric[] => {
    if (!monthlyData || !Array.isArray(monthlyData)) return [];

    const buildingMetrics = monthlyData
      .map(building => {
        const monthData = building.objectAnalyticsDataList.find(d => {
          const date = new Date(d.date);
          return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        });

        return {
          buildingName: building.objectName,
          consumption: monthData?.consumption.totalKwh || 0,
          kwhPerM2: monthData?.efficiency?.kwhPerSquareMeter || 0,
          area: building.totalArea || 0,
        };
      })
      .filter(b => b.kwhPerM2 > 0)
      .sort((a, b) => b.kwhPerM2 - a.kwhPerM2)
      .slice(0, 5);

    return buildingMetrics;
  }, [monthlyData, currentMonth, currentYear]);

  return {
    topBuildings,
    isLoading,
  };
}
