import { useMemo } from 'react';
import { useComparisonQuery, ComparisonType } from '@/hooks/useComparisonQuery';
import { useFiltersQuery } from '@/hooks/useFiltersQuery';
import { BuildingComparison } from '../types';

interface UseComparisonDataProps {
  customerId: number;
  measurement: string;
  referenceYear: number;
  comparisonType: number;
}

export function useComparisonData({
  customerId,
  measurement,
  referenceYear,
  comparisonType
}: UseComparisonDataProps) {
  const { data: comparisonResponse, isLoading, error } = useComparisonQuery({
    customerId,
    measurement,
    year: referenceYear,
    comparisonType: comparisonType as any,
  }, {
    enabled: true,
  });

  const { data: filtersData } = useFiltersQuery(customerId);

  const addressByObjectId = useMemo(() => {
    const map = new Map<number, string>();
    if (Array.isArray(filtersData)) {
      filtersData.forEach((f: any) => {
        if (typeof f.eseObjectId === 'number') {
          map.set(f.eseObjectId, f.objectAddress || '');
        }
      });
    }
    return map;
  }, [filtersData]);

  return {
    comparisonResponse,
    addressByObjectId,
    isLoading,
    error
  };
}
