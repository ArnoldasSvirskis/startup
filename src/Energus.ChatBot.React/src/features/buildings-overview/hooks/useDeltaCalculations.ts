import { useMemo } from 'react';
import { buildingKwhData } from '@/data/building-kwh-data';
import { BuildingMonthlyData, DeltaData, MonthInfo } from '../types';

/**
 * Calculate year-over-year percentage deltas
 */
export function useYearOverYearDeltas(
  filteredData: BuildingMonthlyData,
  buildings: string[],
  selectedYear: string,
  availableMonths: MonthInfo[]
): DeltaData {
  return useMemo(() => {
    const currentYear = parseInt(selectedYear);
    const prevYear = (currentYear - 1).toString();
    
    const prevYearData = buildingKwhData.filter(item => 
      new Date(item.date).getFullYear().toString() === prevYear
    );
    
    const prevYearByBuilding: BuildingMonthlyData = {};
    prevYearData.forEach(item => {
      const building = item.building;
      const month = new Date(item.date).getMonth();
      
      if (!prevYearByBuilding[building]) {
        prevYearByBuilding[building] = {};
      }
      prevYearByBuilding[building][month] = item.kwh;
    });
    
    const deltas: DeltaData = {};
    buildings.forEach(building => {
      deltas[building] = {};
      
      availableMonths.forEach(({ index: monthIndex }) => {
        const currentValue = filteredData[building]?.[monthIndex] || 0;
        
        let prevMonthValue = 0;
        if (monthIndex === 0) {
          prevMonthValue = prevYearByBuilding[building]?.[11] || 0;
        } else {
          prevMonthValue = filteredData[building]?.[monthIndex - 1] || 0;
        }
        
        if (currentValue > 0 && prevMonthValue > 0) {
          const delta = ((currentValue - prevMonthValue) / prevMonthValue) * 100;
          deltas[building][monthIndex] = delta;
        }
      });
    });
    
    return deltas;
  }, [buildings, filteredData, selectedYear, availableMonths]);
}

/**
 * Calculate year-over-year kWh deltas
 */
export function useYearOverYearKwhDeltas(
  filteredData: BuildingMonthlyData,
  buildings: string[],
  selectedYear: string,
  availableMonths: MonthInfo[]
): DeltaData {
  return useMemo(() => {
    const currentYear = parseInt(selectedYear);
    const prevYear = (currentYear - 1).toString();
    
    const prevYearData = buildingKwhData.filter(item => 
      new Date(item.date).getFullYear().toString() === prevYear
    );
    
    const prevYearByBuilding: BuildingMonthlyData = {};
    prevYearData.forEach(item => {
      const building = item.building;
      const month = new Date(item.date).getMonth();
      
      if (!prevYearByBuilding[building]) {
        prevYearByBuilding[building] = {};
      }
      prevYearByBuilding[building][month] = item.kwh;
    });
    
    const deltas: DeltaData = {};
    buildings.forEach(building => {
      deltas[building] = {};
      
      availableMonths.forEach(({ index: monthIndex }) => {
        const currentValue = filteredData[building]?.[monthIndex] || 0;
        
        let prevMonthValue = 0;
        if (monthIndex === 0) {
          prevMonthValue = prevYearByBuilding[building]?.[11] || 0;
        } else {
          prevMonthValue = filteredData[building]?.[monthIndex - 1] || 0;
        }
        
        if (currentValue > 0 && prevMonthValue > 0) {
          const delta = currentValue - prevMonthValue;
          deltas[building][monthIndex] = delta;
        }
      });
    });
    
    return deltas;
  }, [buildings, filteredData, selectedYear, availableMonths]);
}
