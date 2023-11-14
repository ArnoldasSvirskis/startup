import { TimeSeriesResponse, formatMeasureUnit } from '@/types/time-series-api';

interface ChartDataPoint {
  date: string;
  [key: string]: string | number;
}

export interface SeriesInfo {
  key: string;
  buildingName: string;
  metricLabel: string;
  unit: string;
  functionalTypeCode: string;
}

/**
 * Transform time series API response to chart data format
 * Each functional type becomes a separate line in the chart
 */
export function transformTimeSeriesData(
  responses: Array<{ 
    functionalType: string; 
    label: string; 
    unit: string;
    data: TimeSeriesResponse | undefined 
  }>
): { chartData: ChartDataPoint[]; seriesInfo: SeriesInfo[] } {
  const dateMap = new Map<string, ChartDataPoint>();
  const seriesInfo: SeriesInfo[] = [];
  const addedSeriesKeys = new Set<string>();

  // Process each functional type response
  responses.forEach(({ functionalType, label, unit: fallbackUnit, data }) => {
    if (!data || data.length === 0) {
      return;
    }

    // Process each building in the response
    data.forEach((building) => {
      // Track processed functional types per building to avoid duplicates
      const processedFunctionalTypes = new Set<string>();
      
      // Process each time series data entry (functional type)
      building.timeSeriesDataList.forEach((seriesData) => {
        // Skip if we already processed this functional type for this building
        if (processedFunctionalTypes.has(seriesData.functionalType)) {
          return;
        }
        processedFunctionalTypes.add(seriesData.functionalType);
        
        // Use API measureUnit if available, otherwise fallback to provided unit
        const unit = seriesData.measureUnit 
          ? formatMeasureUnit(seriesData.measureUnit) 
          : fallbackUnit;
        
        const buildingLabel = `${building.objectName} - ${label}`;
        
        // Only add series info if not already added (prevent duplicates)
        if (!addedSeriesKeys.has(buildingLabel)) {
          addedSeriesKeys.add(buildingLabel);
          seriesInfo.push({
            key: buildingLabel,
            buildingName: building.objectName,
            metricLabel: label,
            unit,
            functionalTypeCode: functionalType,
          });
        }

        // Process each data point
        seriesData.dataPoints.forEach((point) => {
          const date = new Date(point.time);
          
          // Skip invalid dates
          if (isNaN(date.getTime())) {
            return;
          }
          
          // Use full ISO timestamp as key to preserve hourly granularity
          const dateKey = date.toISOString();

          if (!dateMap.has(dateKey)) {
            dateMap.set(dateKey, { date: dateKey });
          }

          const dataPoint = dateMap.get(dateKey)!;
          dataPoint[buildingLabel] = point.value;
        });
      });
    });
  });

  // Convert map to sorted array
  const chartData = Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  
  return { chartData, seriesInfo };
}
