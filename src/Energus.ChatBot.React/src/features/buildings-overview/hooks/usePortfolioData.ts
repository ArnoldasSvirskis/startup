import { useMemo } from 'react';
import { useEnergyPowerImportedQuery } from '@/hooks/useEnergyPowerImportedQuery';
import { buildingAreaData } from '@/data/building-area-data';
import { BuildingSummaryData, PortfolioConsumptionData } from '../types';
import { buildingKwhData } from '@/data/building-kwh-data';

/**
 * Calculate building summary data
 */
export function useBuildingSummaryData(
  buildings: string[],
  selectedYear: string
): BuildingSummaryData[] {
  return useMemo(() => {
    const result = buildings.map(building => {
      const currentYearData = buildingKwhData.filter(item => 
        item.building === building && 
        new Date(item.date).getFullYear().toString() === selectedYear
      );
      const currentYearTotal = currentYearData.reduce((sum, item) => sum + item.kwh, 0);
      
      const prevYear = (parseInt(selectedYear) - 1).toString();
      const prevYearData = buildingKwhData.filter(item => 
        item.building === building && 
        new Date(item.date).getFullYear().toString() === prevYear
      );
      const prevYearTotal = prevYearData.reduce((sum, item) => sum + item.kwh, 0);
      
      const monthlyAvg = currentYearData.length > 0 ? currentYearTotal / currentYearData.length : 0;
      const area = buildingAreaData[building] || 0;
      const workingHours = "7.30-17.30";
      
      return {
        building,
        area,
        workingHours,
        currentYearTotal,
        prevYearTotal,
        monthlyAvg
      };
    });
    
    return result.sort((a, b) => a.building.localeCompare(b.building));
  }, [buildings, selectedYear]);
}

/**
 * Hook for calculating aggregated monthly consumption data for multiple years
 * @param customerId - The customer ID
 * @param selectedYears - Array of years to get data for (max 5 years)
 * @param energyDataType - Type of energy data to use ('full', 'working', 'nonWorking')
 * @param selectedBuildingId - Optional building ID to filter data (null = all buildings)
 * @returns Object with consumption data grouped by year and loading/error states
 */
export function useMultiYearPortfolioData(
  customerId: number, 
  selectedYears: string[], 
  energyDataType: 'full' | 'working' | 'nonWorking' = 'full',
  selectedBuildingId: string | null = null
) {
  // Create up to 5 fixed query slots to comply with Rules of Hooks
  const year1 = selectedYears[0] ? parseInt(selectedYears[0]) : null;
  const year2 = selectedYears[1] ? parseInt(selectedYears[1]) : null;
  const year3 = selectedYears[2] ? parseInt(selectedYears[2]) : null;
  const year4 = selectedYears[3] ? parseInt(selectedYears[3]) : null;
  const year5 = selectedYears[4] ? parseInt(selectedYears[4]) : null;

  const query1 = useEnergyPowerImportedQuery({
    customerId,
    year: year1 || new Date().getFullYear(),
  });

  const query2 = useEnergyPowerImportedQuery({
    customerId,
    year: year2 || new Date().getFullYear(),
  });

  const query3 = useEnergyPowerImportedQuery({
    customerId,
    year: year3 || new Date().getFullYear(),
  });

  const query4 = useEnergyPowerImportedQuery({
    customerId,
    year: year4 || new Date().getFullYear(),
  });

  const query5 = useEnergyPowerImportedQuery({
    customerId,
    year: year5 || new Date().getFullYear(),
  });

  const activeQueries = [
    year1 ? { year: year1, query: query1 } : null,
    year2 ? { year: year2, query: query2 } : null,
    year3 ? { year: year3, query: query3 } : null,
    year4 ? { year: year4, query: query4 } : null,
    year5 ? { year: year5, query: query5 } : null,
  ].filter((q): q is { year: number; query: typeof query1 } => q !== null);

  const isLoading = activeQueries.some(q => q.query.isLoading);
  const error = activeQueries.find(q => q.query.error)?.query.error;

  const portfolioDataByYear = useMemo(() => {
    const MONTH_NAMES = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // JavaScript uses 0-11

    const result: Record<string, PortfolioConsumptionData[]> = {};

    activeQueries.forEach(({ year, query }) => {
      if (!query.data) {
        result[year.toString()] = [];
        return;
      }

      // Select the appropriate data source based on energyDataType
      const dataSource = 
        energyDataType === 'working' ? query.data.fullYearMonthlyWorkingHoursEnergyData :
        energyDataType === 'nonWorking' ? query.data.fullYearMonthlyNonWorkingHoursEnergyData :
        query.data.fullYearMonthlyEnergyData;

      if (!dataSource) {
        result[year.toString()] = [];
        return;
      }

      const monthlyTotals: Record<number, number> = {};
      
      dataSource.forEach(building => {
        // Filter by building if one is selected
        if (selectedBuildingId && building.objectId.toString() !== selectedBuildingId) {
          return;
        }
        
        if (!building.objectAnalyticsDataList || !Array.isArray(building.objectAnalyticsDataList)) {
          return;
        }
        
        building.objectAnalyticsDataList.forEach(dataPoint => {
          const date = new Date(dataPoint.date);
          const month = date.getMonth(); // 0-11
          
          if (!monthlyTotals[month]) {
            monthlyTotals[month] = 0;
          }
          monthlyTotals[month] += dataPoint.consumption.totalKwh;
        });
      });

      const portfolioData: PortfolioConsumptionData[] = [];
      Object.keys(monthlyTotals).forEach(monthKey => {
        const month = parseInt(monthKey); // 0-11
        const totalKwh = monthlyTotals[month];
        
        const isFullyClosed = year < currentYear || (year === currentYear && month < currentMonth);
        
        if (totalKwh > 0 && isFullyClosed) {
          portfolioData.push({
            month: MONTH_NAMES[month],
            consumption: totalKwh / 1000,
            heatingDegreeDays: 0,
            coolingDegreeDays: 0,
          });
        }
      });

      result[year.toString()] = portfolioData;
    });

    return result;
  }, [
    query1.data,
    query2.data,
    query3.data,
    query4.data,
    query5.data,
    selectedYears.join(','),
    energyDataType,
    selectedBuildingId
  ]);

  return {
    dataByYear: portfolioDataByYear,
    isLoading,
    error,
  };
}
