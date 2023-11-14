import { useMemo } from 'react';
import { BuildingComparison } from '../types';
import { SortConfig } from '@/core/types/common';

interface UseComparisonCalculationsProps {
  comparisonResponse: any;
  addressByObjectId: Map<number, string>;
  currentYear: number;
  referenceYear: number;
  sortConfig: SortConfig;
}

export function useComparisonCalculations({
  comparisonResponse,
  addressByObjectId,
  currentYear,
  referenceYear,
  sortConfig
}: UseComparisonCalculationsProps) {
  const buildingData = useMemo(() => {
    const api = comparisonResponse?.comparisonData || [];
    const prevYear = comparisonResponse?.year ?? referenceYear;
    const curYear = currentYear;

    const data: BuildingComparison[] = api.map((item: any) => {
      const address = addressByObjectId.get(item.eseObjectId);
      const displayName = address || item.buildingName || 'Unknown';
      const rowKey = `${displayName}-${item.eseObjectId}`;
      const yearData: { [year: number]: number } = {};
      yearData[prevYear] = item.previousValue ?? 0;
      yearData[curYear] = item.currentValue ?? 0;
      const numeric = (item.currentValue ?? 0) - (item.previousValue ?? 0);
      const percentage = item.changePercentage ?? 
        (yearData[prevYear] !== 0 ? (numeric / yearData[prevYear]) * 100 : 0);
      
      return {
        building: displayName,
        id: item.eseObjectId,
        rowKey,
        yearData,
        differences: [{
          years: `${curYear} vs ${prevYear}`,
          numeric,
          percentage
        }]
      };
    });

    if (!sortConfig) return data;

    return data.sort((a, b) => {
      if (sortConfig.key === 'building') {
        const result = a.building.localeCompare(b.building);
        return sortConfig.direction === 'asc' ? result : -result;
      } else if (sortConfig.key.startsWith('year-')) {
        const year = parseInt(sortConfig.key.split('-')[1]);
        const result = (a.yearData[year] || 0) - (b.yearData[year] || 0);
        return sortConfig.direction === 'asc' ? result : -result;
      } else if (sortConfig.key.startsWith('diff-')) {
        const diffIndex = parseInt(sortConfig.key.split('-')[1]);
        const aDiff = a.differences[diffIndex]?.numeric || 0;
        const bDiff = b.differences[diffIndex]?.numeric || 0;
        const result = aDiff - bDiff;
        return sortConfig.direction === 'asc' ? result : -result;
      }
      return 0;
    });
  }, [comparisonResponse, referenceYear, currentYear, sortConfig, addressByObjectId]);

  const selectedYears = useMemo(() => {
    if (!comparisonResponse?.year) return [];
    return [comparisonResponse.year, currentYear].sort((a, b) => a - b);
  }, [comparisonResponse, currentYear]);

  const totalRowData = useMemo(() => {
    if (buildingData.length === 0) return null;

    const yearTotals = selectedYears.map(year => {
      const total = buildingData.reduce((sum, item) => sum + (item.yearData[year] || 0), 0);
      return { year, total };
    });

    const differenceTotals = selectedYears.length > 1 && buildingData[0]?.differences 
      ? buildingData[0].differences.map((diff, index) => {
          const totalDiff = buildingData.reduce((sum, item) => 
            sum + (item.differences[index]?.numeric || 0), 0);
          const [currLabel, prevLabel] = (diff.years || "").split(" vs ");
          const diffCurrYear = parseInt(currLabel || "0");
          const diffPrevYear = parseInt(prevLabel || "0");
          const currentTotal = buildingData.reduce((sum, item) => 
            sum + (item.yearData[diffCurrYear] || 0), 0);
          const previousTotal = buildingData.reduce((sum, item) => 
            sum + (item.yearData[diffPrevYear] || 0), 0);
          const totalPercentage = previousTotal !== 0 
            ? ((currentTotal - previousTotal) / previousTotal) * 100 
            : 0;
          
          return { index, totalDiff, totalPercentage, years: diff.years };
        })
      : [];

    return { yearTotals, differenceTotals };
  }, [buildingData, selectedYears]);

  return {
    buildingData,
    selectedYears,
    totalRowData
  };
}
