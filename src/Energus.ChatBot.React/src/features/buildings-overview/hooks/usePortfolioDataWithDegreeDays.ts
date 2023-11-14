import { useMemo } from 'react';
import { useMonthlyConsumptionQuery } from '@/hooks/useMonthlyConsumptionQuery';
import { useEnergyPowerImportedQuery } from '@/hooks/useEnergyPowerImportedQuery';
import { PortfolioConsumptionData } from '../types';
import { EnergyDataType } from '@/types/energy-api';
import { mergePortfolioData } from '../utils/mergePortfolioData';

/**
 * Hook for fetching portfolio consumption data with degree days
 * For electricity: uses energy-power-imported-data API for consumption (with working/non-working splits) and monthly-consumption API for degree days
 * For heating: uses monthly-consumption API for both consumption and degree days (no working/non-working split)
 * @param customerId - The customer ID
 * @param selectedYears - Array of years to get data for (max 5 years)
 * @param energyDataType - Type of energy data (full/working/nonWorking)
 * @param selectedBuildingId - Optional building ID to filter data (null = all buildings)
 * @param energyFunctionalType - Type of energy (EnergyPowerImported or HeatingEnergyConsumption)
 * @returns Object with consumption data grouped by year and loading/error states
 */
export function usePortfolioDataWithDegreeDays(
  customerId: number,
  selectedYears: string[],
  energyDataType: EnergyDataType = 'full',
  selectedBuildingId: string | null = null,
  energyFunctionalType: string = 'EnergyPowerImported'
) {
  // Create up to 5 fixed query slots for both APIs to comply with Rules of Hooks
  const year1 = selectedYears[0] ? parseInt(selectedYears[0]) : null;
  const year2 = selectedYears[1] ? parseInt(selectedYears[1]) : null;
  const year3 = selectedYears[2] ? parseInt(selectedYears[2]) : null;
  const year4 = selectedYears[3] ? parseInt(selectedYears[3]) : null;
  const year5 = selectedYears[4] ? parseInt(selectedYears[4]) : null;

  const currentYear = new Date().getFullYear();
  
  // For heating energy, use monthly-consumption API for both consumption and degree days
  const isHeatingEnergy = energyFunctionalType === 'HeatingEnergyConsumption';

  // Fetch consumption data from energy-power-imported-data API (only for electricity)
  const consumptionQuery1 = useEnergyPowerImportedQuery({
    customerId,
    year: year1 || currentYear,
    energyFunctionalType,
    enabled: !isHeatingEnergy,
  });

  const consumptionQuery2 = useEnergyPowerImportedQuery({
    customerId,
    year: year2 || currentYear,
    energyFunctionalType,
    enabled: !isHeatingEnergy,
  });

  const consumptionQuery3 = useEnergyPowerImportedQuery({
    customerId,
    year: year3 || currentYear,
    energyFunctionalType,
    enabled: !isHeatingEnergy,
  });

  const consumptionQuery4 = useEnergyPowerImportedQuery({
    customerId,
    year: year4 || currentYear,
    energyFunctionalType,
    enabled: !isHeatingEnergy,
  });

  const consumptionQuery5 = useEnergyPowerImportedQuery({
    customerId,
    year: year5 || currentYear,
    energyFunctionalType,
    enabled: !isHeatingEnergy,
  });

  // Fetch data from monthly-consumption API
  // For electricity: only degree days
  // For heating: both consumption and degree days
  const ddQuery1 = useMonthlyConsumptionQuery({
    customerId,
    from: `${year1 || currentYear}-01-01`,
    to: `${year1 || currentYear}-12-31`,
    energyFunctionalType,
  });

  const ddQuery2 = useMonthlyConsumptionQuery({
    customerId,
    from: `${year2 || currentYear}-01-01`,
    to: `${year2 || currentYear}-12-31`,
    energyFunctionalType,
  });

  const ddQuery3 = useMonthlyConsumptionQuery({
    customerId,
    from: `${year3 || currentYear}-01-01`,
    to: `${year3 || currentYear}-12-31`,
    energyFunctionalType,
  });

  const ddQuery4 = useMonthlyConsumptionQuery({
    customerId,
    from: `${year4 || currentYear}-01-01`,
    to: `${year4 || currentYear}-12-31`,
    energyFunctionalType,
  });

  const ddQuery5 = useMonthlyConsumptionQuery({
    customerId,
    from: `${year5 || currentYear}-01-01`,
    to: `${year5 || currentYear}-12-31`,
    energyFunctionalType,
  });

  const activeQueries = [
    year1 ? { year: year1, consumptionQuery: consumptionQuery1, ddQuery: ddQuery1 } : null,
    year2 ? { year: year2, consumptionQuery: consumptionQuery2, ddQuery: ddQuery2 } : null,
    year3 ? { year: year3, consumptionQuery: consumptionQuery3, ddQuery: ddQuery3 } : null,
    year4 ? { year: year4, consumptionQuery: consumptionQuery4, ddQuery: ddQuery4 } : null,
    year5 ? { year: year5, consumptionQuery: consumptionQuery5, ddQuery: ddQuery5 } : null,
  ].filter((q): q is { year: number; consumptionQuery: typeof consumptionQuery1; ddQuery: typeof ddQuery1 } => q !== null);

  const isLoading = isHeatingEnergy 
    ? activeQueries.some(q => q.ddQuery.isLoading)
    : activeQueries.some(q => q.consumptionQuery.isLoading || q.ddQuery.isLoading);
    
  const error = isHeatingEnergy
    ? activeQueries.find(q => q.ddQuery.error)?.ddQuery.error
    : activeQueries.find(q => q.consumptionQuery.error || q.ddQuery.error)?.consumptionQuery.error || 
      activeQueries.find(q => q.ddQuery.error)?.ddQuery.error;

  const portfolioDataByYear = useMemo(() => {
    const result: Record<string, PortfolioConsumptionData[]> = {};

    activeQueries.forEach(({ year, consumptionQuery, ddQuery }) => {
      // For heating energy, consumption data comes from ddQuery (monthly-consumption API)
      // For electricity, consumption comes from consumptionQuery (energy-power-imported-data API)
      const consumptionData = isHeatingEnergy ? ddQuery.data : consumptionQuery.data;
      
      result[year] = mergePortfolioData(
        consumptionData,
        ddQuery.data,
        year,
        energyDataType,
        selectedBuildingId,
        isHeatingEnergy
      );
    });

    return result;
  }, [
    consumptionQuery1.data,
    consumptionQuery2.data,
    consumptionQuery3.data,
    consumptionQuery4.data,
    consumptionQuery5.data,
    ddQuery1.data,
    ddQuery2.data,
    ddQuery3.data,
    ddQuery4.data,
    ddQuery5.data,
    selectedYears.join(','),
    energyDataType,
    selectedBuildingId,
    isHeatingEnergy
  ]);

  return {
    dataByYear: portfolioDataByYear,
    isLoading,
    error,
  };
}
