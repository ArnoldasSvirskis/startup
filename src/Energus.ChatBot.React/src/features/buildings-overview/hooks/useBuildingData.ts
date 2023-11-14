import { useMemo } from 'react';
import { buildingKwhData } from '@/data/building-kwh-data';
import { BuildingMonthlyData, BuildingSummaries, MonthInfo, DeltaData } from '../types';

/**
 * Hook to process and filter building data
 */
export function useBuildingData(selectedYear: string) {
  // Get unique years
  const availableYears = useMemo(() => {
    const years = new Set(buildingKwhData.map(item => new Date(item.date).getFullYear().toString()));
    return Array.from(years).sort();
  }, []);

  // Get unique buildings
  const buildings = useMemo(() => {
    return Array.from(new Set(buildingKwhData.map(item => item.building))).sort();
  }, []);

  // Filter and organize data by year
  const filteredData = useMemo((): BuildingMonthlyData => {
    const yearData = buildingKwhData.filter(item => 
      new Date(item.date).getFullYear().toString() === selectedYear
    );

    const buildingData: BuildingMonthlyData = {};
    yearData.forEach(item => {
      const building = item.building;
      const month = new Date(item.date).getMonth();
      
      if (!buildingData[building]) {
        buildingData[building] = {};
      }
      buildingData[building][month] = item.kwh;
    });

    return buildingData;
  }, [selectedYear]);

  // Calculate building summaries
  const buildingSummaries = useMemo((): BuildingSummaries => {
    const summaries: BuildingSummaries = {};
    
    Object.entries(filteredData).forEach(([building, monthData]) => {
      const values = Object.values(monthData);
      const total = values.reduce((sum, val) => sum + val, 0);
      const min = Math.min(...values);
      const max = Math.max(...values);
      
      const changes: BuildingSummaries[string]['changes'] = {};
      for (let month = 0; month < 12; month++) {
        const currentValue = monthData[month] || 0;
        const prevValue = monthData[month - 1];
        
        let change = 0;
        let isSignificant = false;
        
        if (prevValue !== undefined && prevValue > 0) {
          change = ((currentValue - prevValue) / prevValue) * 100;
          isSignificant = change > 10;
        }
        
        changes[month] = { value: currentValue, change, isSignificant };
      }
      
      summaries[building] = { total, min, max, changes };
    });
    
    return summaries;
  }, [filteredData]);

  // Get available months
  const availableMonths = useMemo((): MonthInfo[] => {
    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    
    const monthsWithData = new Set<number>();
    Object.values(filteredData).forEach(buildingData => {
      Object.keys(buildingData).forEach(monthKey => {
        monthsWithData.add(parseInt(monthKey));
      });
    });
    
    return Array.from(monthsWithData)
      .sort((a, b) => a - b)
      .map(monthIndex => ({ index: monthIndex, name: monthNames[monthIndex] }));
  }, [filteredData]);

  // Calculate max and min values
  const { maxValue, minValue } = useMemo(() => {
    const values = Object.values(filteredData).flatMap(buildingMonths => 
      Object.values(buildingMonths)
    );
    return {
      maxValue: Math.max(...values, 0),
      minValue: Math.min(...values, 0)
    };
  }, [filteredData]);

  return {
    availableYears,
    buildings,
    filteredData,
    buildingSummaries,
    availableMonths,
    maxValue,
    minValue
  };
}
