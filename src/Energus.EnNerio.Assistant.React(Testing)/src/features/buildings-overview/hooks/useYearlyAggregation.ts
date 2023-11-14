import { useMemo } from 'react';
import { BuildingMonthlyData, BuildingSummaries } from '../types';

export interface YearlyData {
  [building: string]: {
    [year: string]: number;
  };
}

export interface YearlySummary {
  total: number;
  min: number;
  max: number;
  change: number;
}

export interface YearlySummaries {
  [building: string]: {
    [year: string]: YearlySummary;
  };
}

export function useYearlyAggregation(
  allYearsData: Record<string, { filteredData: BuildingMonthlyData }>,
  availableYears: string[]
) {
  return useMemo(() => {
    const yearlyData: YearlyData = {};
    const yearlySummaries: YearlySummaries = {};
    
    // Aggregate data by year for each building
    Object.keys(allYearsData).forEach(year => {
      const { filteredData } = allYearsData[year];
      
      Object.keys(filteredData).forEach(building => {
        if (!yearlyData[building]) {
          yearlyData[building] = {};
          yearlySummaries[building] = {};
        }
        
        // Sum all months for this building and year
        const yearTotal = Object.values(filteredData[building]).reduce((sum, value) => sum + value, 0);
        yearlyData[building][year] = yearTotal;
        
        // Calculate summary for this year
        const monthlyValues = Object.values(filteredData[building]);
        yearlySummaries[building][year] = {
          total: yearTotal,
          min: Math.min(...monthlyValues),
          max: Math.max(...monthlyValues),
          change: 0 // Will be calculated below
        };
      });
    });
    
    // Calculate year-over-year changes
    const sortedYears = availableYears.sort();
    Object.keys(yearlySummaries).forEach(building => {
      sortedYears.forEach((year, idx) => {
        if (idx > 0 && yearlySummaries[building][year]) {
          const prevYear = sortedYears[idx - 1];
          const currentTotal = yearlySummaries[building][year].total;
          const prevTotal = yearlySummaries[building][prevYear]?.total || 0;
          
          if (prevTotal > 0) {
            yearlySummaries[building][year].change = 
              ((currentTotal - prevTotal) / prevTotal) * 100;
          }
        }
      });
    });
    
    return { yearlyData, yearlySummaries };
  }, [allYearsData, availableYears]);
}
