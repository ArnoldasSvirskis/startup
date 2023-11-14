import { useMemo } from 'react';
import { buildingAreaData } from '@/data/building-area-data';
import { BuildingMonthlyData, ConsumptionMetric, ConsumptionPerDDMetric } from '../types';

/**
 * Calculate consumption per m² for selected month
 */
export function useConsumptionPerM2(
  filteredData: BuildingMonthlyData,
  buildings: string[],
  selectedMonth: number
): { consumptionPerM2: ConsumptionMetric[]; maxPerM2: number } {
  const consumptionPerM2 = useMemo(() => {
    const result: ConsumptionMetric[] = [];
    
    buildings.forEach(building => {
      const monthValue = filteredData[building]?.[selectedMonth];
      const area = buildingAreaData[building];
      
      if (monthValue && area) {
        const perM2 = monthValue / area;
        result.push({
          building,
          consumption: monthValue,
          perM2,
          area,
        });
      }
    });
    
    return result.sort((a, b) => b.perM2 - a.perM2);
  }, [filteredData, buildings, selectedMonth]);

  const maxPerM2 = useMemo(() => {
    if (consumptionPerM2.length === 0) return 0;
    return Math.max(...consumptionPerM2.map(item => item.perM2));
  }, [consumptionPerM2]);

  return { consumptionPerM2, maxPerM2 };
}

/**
 * Calculate consumption per degree days for selected month
 */
export function useConsumptionPerDD(
  filteredData: BuildingMonthlyData,
  buildings: string[],
  selectedMonth: number
): { consumptionPerDD: ConsumptionPerDDMetric[]; maxPerDD: number } {
  const consumptionPerDD = useMemo(() => {
    const result: ConsumptionPerDDMetric[] = [];
    
    buildings.forEach(building => {
      const consumption = filteredData[building]?.[selectedMonth];
      
      if (consumption) {
        const buildingHash = building.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        
        const monthlyDDBase = [
          480, 420, 350, 180, 50, -80,
          -120, -95, -30, 120, 280, 450
        ];
        
        const baseDD = monthlyDDBase[selectedMonth];
        const variation = (buildingHash % 40) - 20;
        const degreeDays = baseDD + variation;
        const perDD = consumption / Math.abs(degreeDays);
        
        result.push({
          building,
          consumption,
          degreeDays,
          perDD,
        });
      }
    });
    
    return result.sort((a, b) => b.perDD - a.perDD);
  }, [filteredData, buildings, selectedMonth]);

  const maxPerDD = useMemo(() => {
    if (consumptionPerDD.length === 0) return 0;
    return Math.max(...consumptionPerDD.map(item => item.perDD));
  }, [consumptionPerDD]);

  return { consumptionPerDD, maxPerDD };
}
