import { useMemo } from 'react';
import { SortConfig } from '@/core/types/common';

interface UseBuildingsSortingProps {
  buildingsList: string[];
  sortConfig: SortConfig;
  heatmapData: {
    buildingSummaries: any;
    filteredData: any;
  };
  allYearsData: Record<string, { filteredData: any; buildingSummaries: any }>;
  availableYears: string[];
}

export function useBuildingsSorting({
  buildingsList,
  sortConfig,
  heatmapData,
  allYearsData,
  availableYears
}: UseBuildingsSortingProps) {
  return useMemo(() => {
    if (!sortConfig) return buildingsList;

    return [...buildingsList].sort((a, b) => {
      let aValue: number | string;
      let bValue: number | string;

      if (sortConfig.key === 'building') {
        aValue = a;
        bValue = b;
      } else if (sortConfig.key === 'total') {
        aValue = heatmapData.buildingSummaries[a]?.total || 0;
        bValue = heatmapData.buildingSummaries[b]?.total || 0;
      } else if (sortConfig.key === 'min') {
        aValue = heatmapData.buildingSummaries[a]?.min || 0;
        bValue = heatmapData.buildingSummaries[b]?.min || 0;
      } else if (sortConfig.key === 'max') {
        aValue = heatmapData.buildingSummaries[a]?.max || 0;
        bValue = heatmapData.buildingSummaries[b]?.max || 0;
      } else if (sortConfig.key === 'monthlyAverage') {
        aValue = calculateMonthlyAverage(a, allYearsData, availableYears);
        bValue = calculateMonthlyAverage(b, allYearsData, availableYears);
      } else if (sortConfig.key === 'difference') {
        aValue = calculateDifference(a, allYearsData, availableYears);
        bValue = calculateDifference(b, allYearsData, availableYears);
      } else if (sortConfig.key === 'differencePercent') {
        aValue = calculateDifferencePercent(a, allYearsData, availableYears);
        bValue = calculateDifferencePercent(b, allYearsData, availableYears);
      } else if (sortConfig.key === 'forecast') {
        aValue = calculateForecast(a, allYearsData, availableYears);
        bValue = calculateForecast(b, allYearsData, availableYears);
      } else if (sortConfig.key === 'predictedSavings') {
        aValue = calculatePredictedSavings(a, allYearsData, availableYears);
        bValue = calculatePredictedSavings(b, allYearsData, availableYears);
      } else {
        const monthIndex = parseInt(sortConfig.key);
        aValue = heatmapData.filteredData[a]?.[monthIndex] || 0;
        bValue = heatmapData.filteredData[b]?.[monthIndex] || 0;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortConfig.direction === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return sortConfig.direction === 'asc' 
        ? (aValue as number) - (bValue as number)
        : (bValue as number) - (aValue as number);
    });
  }, [buildingsList, heatmapData, sortConfig, allYearsData, availableYears]);
}

// Helper functions for calculations
function calculateMonthlyAverage(
  building: string, 
  allYearsData: Record<string, any>, 
  availableYears: string[]
): number {
  const currentYear = availableYears[availableYears.length - 1];
  const currentYearMonthlyData = allYearsData?.[currentYear]?.filteredData[building] || {};
  const monthsWithData = Object.keys(currentYearMonthlyData).filter(
    m => currentYearMonthlyData[parseInt(m)] > 0
  ).length;
  const currentYearTotal = (Object.values(currentYearMonthlyData) as number[]).reduce((s, v) => s + v, 0);
  return monthsWithData > 0 ? currentYearTotal / monthsWithData : 0;
}

function calculateDifference(
  building: string, 
  allYearsData: Record<string, any>, 
  availableYears: string[]
): number {
  const currentYear = availableYears[availableYears.length - 1];
  const previousYear = String(parseInt(currentYear) - 1);
  const current = (Object.values(allYearsData?.[currentYear]?.filteredData[building] || {}) as number[])
    .reduce((s, v) => s + v, 0);
  const previous = (Object.values(allYearsData?.[previousYear]?.filteredData[building] || {}) as number[])
    .reduce((s, v) => s + v, 0);
  return previous - current;
}

function calculateDifferencePercent(
  building: string, 
  allYearsData: Record<string, any>, 
  availableYears: string[]
): number {
  const currentYear = availableYears[availableYears.length - 1];
  const previousYear = String(parseInt(currentYear) - 1);
  const current = (Object.values(allYearsData?.[currentYear]?.filteredData[building] || {}) as number[])
    .reduce((s, v) => s + v, 0);
  const previous = (Object.values(allYearsData?.[previousYear]?.filteredData[building] || {}) as number[])
    .reduce((s, v) => s + v, 0);
  return previous > 0 ? ((previous - current) / previous) * 100 : 0;
}

function calculateForecast(
  building: string, 
  allYearsData: Record<string, any>, 
  availableYears: string[]
): number {
  const currentYear = availableYears[availableYears.length - 1];
  const currentYearMonthlyData = allYearsData?.[currentYear]?.filteredData[building] || {};
  const monthsWithData = Object.keys(currentYearMonthlyData).filter(
    m => currentYearMonthlyData[parseInt(m)] > 0
  ).length;
  const monthsWithDataNumbers = Object.keys(currentYearMonthlyData)
    .map(m => parseInt(m))
    .filter(m => currentYearMonthlyData[m] > 0);
  const lastMonthWithData = monthsWithDataNumbers.length > 0 
    ? Math.max(...monthsWithDataNumbers) 
    : 0;
  const monthsLeft = 12 - (lastMonthWithData + 1);
  const currentYearTotal = (Object.values(currentYearMonthlyData) as number[])
    .reduce((s, v) => s + v, 0);
  const monthlyAverage = monthsWithData > 0 ? currentYearTotal / monthsWithData : 0;
  return currentYearTotal + (monthsLeft * monthlyAverage);
}

function calculatePredictedSavings(
  building: string, 
  allYearsData: Record<string, any>, 
  availableYears: string[]
): number {
  const currentYear = availableYears[availableYears.length - 1];
  const previousYear = String(parseInt(currentYear) - 1);
  const currentYearMonthlyData = allYearsData?.[currentYear]?.filteredData[building] || {};
  const monthsWithData = Object.keys(currentYearMonthlyData).filter(
    m => currentYearMonthlyData[parseInt(m)] > 0
  ).length;
  const monthsWithDataNumbers = Object.keys(currentYearMonthlyData)
    .map(m => parseInt(m))
    .filter(m => currentYearMonthlyData[m] > 0);
  const lastMonthWithData = monthsWithDataNumbers.length > 0 
    ? Math.max(...monthsWithDataNumbers) 
    : 0;
  const monthsLeft = 12 - (lastMonthWithData + 1);
  const currentYearTotal = (Object.values(currentYearMonthlyData) as number[])
    .reduce((s, v) => s + v, 0);
  const previousYearTotal = (Object.values(allYearsData?.[previousYear]?.filteredData[building] || {}) as number[])
    .reduce((s, v) => s + v, 0);
  const monthlyAverage = monthsWithData > 0 ? currentYearTotal / monthsWithData : 0;
  const difference = previousYearTotal - currentYearTotal;
  return difference - (monthsLeft * monthlyAverage);
}
