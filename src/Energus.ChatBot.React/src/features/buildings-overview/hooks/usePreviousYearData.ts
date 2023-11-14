import { useMonthlyConsumptionQuery } from '@/hooks/useMonthlyConsumptionQuery';

interface UsePreviousYearDataParams {
  customerId: number;
  year: number;
  energyFunctionalType?: string;
}

/**
 * Hook for fetching previous year consumption data
 * Encapsulates the logic for constructing the date range for the previous year
 */
export function usePreviousYearData({ 
  customerId, 
  year,
  energyFunctionalType = 'EnergyPowerImported' 
}: UsePreviousYearDataParams) {
  const previousYear = year - 1;
  const previousFrom = `${previousYear}-01-01`;
  const previousTo = `${previousYear}-12-31`;

  const { data: previousData, isLoading: isLoadingPrevious } = useMonthlyConsumptionQuery({
    customerId,
    from: previousFrom,
    to: previousTo,
    energyFunctionalType,
  });

  return {
    previousData,
    isLoadingPrevious,
    previousYear,
  };
}
