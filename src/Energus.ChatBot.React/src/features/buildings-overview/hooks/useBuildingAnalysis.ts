import { useState, useMemo } from 'react';
import { useBuildingOverviewDataQuery } from '@/hooks/useBuildingOverviewDataQuery';
import { useTimeSeriesDataQuery } from '@/hooks/useTimeSeriesDataQuery';
import { useObjectDegreeDaysQuery } from '@/hooks/useObjectDegreeDaysQuery';
import { transformTimeSeriesData } from '../utils/transformTimeSeriesData';
import { transformDegreeDaysData, mergeChartData } from '../utils/transformDegreeDaysData';
import { format, startOfDay, endOfDay } from 'date-fns';

export interface SelectedFunctionalType {
  code: string;
  label: string;
  aggregation: string;
  system: string;
  unit: string;
}

/**
 * Hook to manage building analysis state and data for comparing two buildings
 * Makes separate API calls per building since API only returns one object per request
 */
export function useBuildingAnalysis() {
  const customerId = 75; // TODO: Get from context or settings
  
  const [selectedBuildings, setSelectedBuildings] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<SelectedFunctionalType[]>([]);
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: new Date(2024, 0, 1),
    to: new Date(2025, 7, 31),
  });

  // Fetch building overview data to get objectIds
  const { data: overviewData, isLoading: isLoadingBuildings } = useBuildingOverviewDataQuery({
    customerId,
    energyFunctionalType: 'EnergyPowerImported'
  });

  // Extract unique building names and create objectId map
  const { availableBuildings, buildingToObjectIdMap } = useMemo(() => {
    if (!overviewData) {
      return { availableBuildings: [], buildingToObjectIdMap: new Map<string, number>() };
    }
    
    const map = new Map<string, number>();
    overviewData.forEach(building => {
      map.set(building.objectName, building.objectId);
    });
    
    const buildings = Array.from(map.keys()).sort();
    return { availableBuildings: buildings, buildingToObjectIdMap: map };
  }, [overviewData]);

  // Get objectIds for selected buildings (max 2)
  const objectId1 = buildingToObjectIdMap.get(selectedBuildings[0] || '') || 0;
  const objectId2 = buildingToObjectIdMap.get(selectedBuildings[1] || '') || 0;

  // Separate degree days types from regular functional types
  const degreeDaysTypes = selectedTypes.filter(type => 
    ['heatingDegreeDays', 'coolingDegreeDays', 'totalDegreeDays'].includes(type.code)
  );
  const regularTypes = selectedTypes.filter(type => 
    !['heatingDegreeDays', 'coolingDegreeDays', 'totalDegreeDays'].includes(type.code)
  );

  const fromDate = format(startOfDay(dateRange.from), "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'");
  const toDate = format(endOfDay(dateRange.to), "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'");

  // Building 1 queries (5 slots for functional types)
  const b1q1 = useTimeSeriesDataQuery({
    customerId,
    objectIds: objectId1 ? [objectId1] : [],
    functionalType: regularTypes[0]?.code || '',
    from: fromDate,
    to: toDate,
    enabled: objectId1 > 0 && regularTypes.length > 0
  });
  const b1q2 = useTimeSeriesDataQuery({
    customerId,
    objectIds: objectId1 ? [objectId1] : [],
    functionalType: regularTypes[1]?.code || '',
    from: fromDate,
    to: toDate,
    enabled: objectId1 > 0 && regularTypes.length > 1
  });
  const b1q3 = useTimeSeriesDataQuery({
    customerId,
    objectIds: objectId1 ? [objectId1] : [],
    functionalType: regularTypes[2]?.code || '',
    from: fromDate,
    to: toDate,
    enabled: objectId1 > 0 && regularTypes.length > 2
  });
  const b1q4 = useTimeSeriesDataQuery({
    customerId,
    objectIds: objectId1 ? [objectId1] : [],
    functionalType: regularTypes[3]?.code || '',
    from: fromDate,
    to: toDate,
    enabled: objectId1 > 0 && regularTypes.length > 3
  });
  const b1q5 = useTimeSeriesDataQuery({
    customerId,
    objectIds: objectId1 ? [objectId1] : [],
    functionalType: regularTypes[4]?.code || '',
    from: fromDate,
    to: toDate,
    enabled: objectId1 > 0 && regularTypes.length > 4
  });

  // Building 2 queries (5 slots for functional types)
  const b2q1 = useTimeSeriesDataQuery({
    customerId,
    objectIds: objectId2 ? [objectId2] : [],
    functionalType: regularTypes[0]?.code || '',
    from: fromDate,
    to: toDate,
    enabled: objectId2 > 0 && regularTypes.length > 0
  });
  const b2q2 = useTimeSeriesDataQuery({
    customerId,
    objectIds: objectId2 ? [objectId2] : [],
    functionalType: regularTypes[1]?.code || '',
    from: fromDate,
    to: toDate,
    enabled: objectId2 > 0 && regularTypes.length > 1
  });
  const b2q3 = useTimeSeriesDataQuery({
    customerId,
    objectIds: objectId2 ? [objectId2] : [],
    functionalType: regularTypes[2]?.code || '',
    from: fromDate,
    to: toDate,
    enabled: objectId2 > 0 && regularTypes.length > 2
  });
  const b2q4 = useTimeSeriesDataQuery({
    customerId,
    objectIds: objectId2 ? [objectId2] : [],
    functionalType: regularTypes[3]?.code || '',
    from: fromDate,
    to: toDate,
    enabled: objectId2 > 0 && regularTypes.length > 3
  });
  const b2q5 = useTimeSeriesDataQuery({
    customerId,
    objectIds: objectId2 ? [objectId2] : [],
    functionalType: regularTypes[4]?.code || '',
    from: fromDate,
    to: toDate,
    enabled: objectId2 > 0 && regularTypes.length > 4
  });

  const building1Queries = [b1q1, b1q2, b1q3, b1q4, b1q5];
  const building2Queries = [b2q1, b2q2, b2q3, b2q4, b2q5];

  // Fetch degree days data for both buildings separately
  const degreeDaysQuery1 = useObjectDegreeDaysQuery(
    customerId,
    objectId1 ? [objectId1] : [],
    fromDate,
    toDate,
    degreeDaysTypes.length > 0 && objectId1 > 0
  );
  const degreeDaysQuery2 = useObjectDegreeDaysQuery(
    customerId,
    objectId2 ? [objectId2] : [],
    fromDate,
    toDate,
    degreeDaysTypes.length > 0 && objectId2 > 0
  );

  // Check if any data is loading
  const isLoadingData = useMemo(() => {
    const b1Loading = building1Queries.some(q => q.isLoading);
    const b2Loading = building2Queries.some(q => q.isLoading);
    const ddLoading = degreeDaysQuery1.isLoading || degreeDaysQuery2.isLoading;
    return b1Loading || b2Loading || ddLoading;
  }, [building1Queries, building2Queries, degreeDaysQuery1.isLoading, degreeDaysQuery2.isLoading]);

  // Generate chart data from time series responses
  const { chartData, seriesInfo } = useMemo(() => {
    // Combine responses from both buildings for each functional type
    const responses = regularTypes.flatMap((type, index) => {
      const results = [];
      
      // Building 1 data
      if (building1Queries[index]?.data) {
        results.push({
          functionalType: type.code,
          label: type.label,
          unit: type.unit,
          data: building1Queries[index].data
        });
      }
      
      // Building 2 data
      if (building2Queries[index]?.data) {
        results.push({
          functionalType: type.code,
          label: type.label,
          unit: type.unit,
          data: building2Queries[index].data
        });
      }
      
      return results;
    });

    // If no building data yet, create placeholder entries for the transform
    if (responses.length === 0 && regularTypes.length > 0) {
      regularTypes.forEach(type => {
        responses.push({
          functionalType: type.code,
          label: type.label,
          unit: type.unit,
          data: undefined
        });
      });
    }

    const timeSeriesResult = transformTimeSeriesData(responses);
    
    // Transform degree days data if available - combine both buildings
    if (degreeDaysTypes.length > 0) {
      const combinedDegreeDays = [
        ...(degreeDaysQuery1.data || []),
        ...(degreeDaysQuery2.data || [])
      ];
      
      if (combinedDegreeDays.length > 0) {
        const degreeDaysResult = transformDegreeDaysData(
          combinedDegreeDays,
          degreeDaysTypes
        );
        
        // Merge both datasets
        return {
          chartData: mergeChartData(timeSeriesResult.chartData, degreeDaysResult.chartData),
          seriesInfo: [...timeSeriesResult.seriesInfo, ...degreeDaysResult.seriesInfo],
        };
      }
    }
    
    return timeSeriesResult;
  }, [regularTypes, degreeDaysTypes, 
      b1q1.data, b1q2.data, b1q3.data, b1q4.data, b1q5.data,
      b2q1.data, b2q2.data, b2q3.data, b2q4.data, b2q5.data,
      degreeDaysQuery1.data, degreeDaysQuery2.data]);

  const toggleType = (type: SelectedFunctionalType) => {
    setSelectedTypes((prev) => {
      const exists = prev.find((t) => t.code === type.code);
      if (exists) {
        return prev.filter((t) => t.code !== type.code);
      }
      return [...prev, type];
    });
  };

  const removeFunctionalType = (functionalTypeCode: string) => {
    setSelectedTypes(prev => prev.filter(t => t.code !== functionalTypeCode));
  };

  return {
    selectedBuildings,
    setSelectedBuildings,
    selectedTypes,
    toggleType,
    removeFunctionalType,
    dateRange,
    setDateRange,
    availableBuildings,
    chartData,
    seriesInfo,
    isLoadingBuildings,
    isLoadingData,
  };
}
