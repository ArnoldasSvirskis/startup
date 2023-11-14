import { useMemo } from 'react';
import { useEnergyPowerImportedQuery } from '@/hooks/useEnergyPowerImportedQuery';
import { EnergyDataType } from '@/types/energy-api';

interface UseComparisonEnergyDataProps {
  customerId: number;
  selectedYears: number[];
  selectedMonth: string;
  energyDataType: EnergyDataType;
}

export function useComparisonEnergyData({
  customerId,
  selectedYears,
  selectedMonth,
  energyDataType
}: UseComparisonEnergyDataProps) {
  // Fetch data for up to 5 years (prevent too many API calls)
  const year1 = selectedYears[0];
  const year2 = selectedYears[1];
  const year3 = selectedYears[2];
  const year4 = selectedYears[3];
  const year5 = selectedYears[4];

  const query1 = useEnergyPowerImportedQuery({
    customerId,
    year: year1 || new Date().getFullYear()
  });

  const query2 = useEnergyPowerImportedQuery({
    customerId,
    year: year2 || new Date().getFullYear()
  });

  const query3 = useEnergyPowerImportedQuery({
    customerId,
    year: year3 || new Date().getFullYear()
  });

  const query4 = useEnergyPowerImportedQuery({
    customerId,
    year: year4 || new Date().getFullYear()
  });

  const query5 = useEnergyPowerImportedQuery({
    customerId,
    year: year5 || new Date().getFullYear()
  });

  const queries = [
    { year: year1, query: query1 },
    { year: year2, query: query2 },
    { year: year3, query: query3 },
    { year: year4, query: query4 },
    { year: year5, query: query5 }
  ].filter(q => q.year !== undefined);

  const isLoading = queries.some(q => q.query.isLoading);

  const buildingDataMap = useMemo(() => {
    const buildingsSet = new Set<string>();
    const dataMap = new Map<string, { [year: number]: number }>();

    // Get current month to filter out incomplete data
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // JavaScript uses 0-11
    
    // Convert selectedMonth string to JavaScript month (0-11)
    const selectedMonthIndex = parseInt(selectedMonth) - 1;

    queries.forEach(({ year, query }) => {
      if (!year || !query.data) return;

      const dataSource =
        energyDataType === 'working' ? query.data.fullYearMonthlyWorkingHoursEnergyData :
        energyDataType === 'nonWorking' ? query.data.fullYearMonthlyNonWorkingHoursEnergyData :
        query.data.fullYearMonthlyEnergyData;

      if (!dataSource || !Array.isArray(dataSource)) return;

      dataSource.forEach(building => {
        const buildingName = building.objectName;
        buildingsSet.add(buildingName);
        
        if (!building.objectAnalyticsDataList || !Array.isArray(building.objectAnalyticsDataList)) {
          return;
        }

        building.objectAnalyticsDataList.forEach(dataPoint => {
          const date = new Date(dataPoint.date);
          const dataYear = date.getFullYear();
          const dataMonth = date.getMonth();
          
          // Skip current month if it's not fully closed
          if (dataYear === currentYear && dataMonth === currentMonth) {
            return;
          }

          if (dataMonth === selectedMonthIndex) {
            if (!dataMap.has(buildingName)) {
              dataMap.set(buildingName, {});
            }
            const yearData = dataMap.get(buildingName)!;
            yearData[year] = dataPoint.consumption.totalKwh;
          }
        });
      });
    });

    return { buildingsSet, dataMap };
  }, [queries, energyDataType, selectedMonth]);

  return {
    buildingDataMap,
    isLoading
  };
}
