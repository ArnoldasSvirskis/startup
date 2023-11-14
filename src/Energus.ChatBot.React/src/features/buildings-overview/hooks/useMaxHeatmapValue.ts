import { useMemo } from 'react';
import { BuildingMonthlyData } from '../types';

export function useMaxHeatmapValue(filteredData: BuildingMonthlyData, fallbackMax: number) {
  return useMemo(() => {
    let max = 0;
    Object.values(filteredData).forEach(buildingData => {
      Object.values(buildingData).forEach(value => {
        if (value > max) max = value;
      });
    });
    return max || fallbackMax;
  }, [filteredData, fallbackMax]);
}
