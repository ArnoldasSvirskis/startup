import { useMemo } from 'react';
import { BuildingMonthlyData } from '../types';

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export function useAvailableMonths(filteredData: BuildingMonthlyData) {
  return useMemo(() => {
    const monthsSet = new Set<number>();
    Object.values(filteredData).forEach(buildingData => {
      Object.keys(buildingData).forEach(month => {
        monthsSet.add(parseInt(month));
      });
    });
    
    const months = Array.from(monthsSet).sort((a, b) => a - b);
    
    return months.map(index => ({ index, name: MONTH_NAMES[index] }));
  }, [filteredData]);
}
