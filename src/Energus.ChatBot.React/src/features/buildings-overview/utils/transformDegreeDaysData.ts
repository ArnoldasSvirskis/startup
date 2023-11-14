import { ObjectDegreeDaysResponse } from '@/hooks/useObjectDegreeDaysQuery';
import { format } from 'date-fns';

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

interface SelectedDegreeDaysType {
  code: string;
  label: string;
  unit: string;
}

/**
 * Transform degree days API response to chart data format
 */
export function transformDegreeDaysData(
  response: ObjectDegreeDaysResponse[],
  selectedTypes: SelectedDegreeDaysType[]
): { chartData: ChartDataPoint[]; seriesInfo: SeriesInfo[] } {
  const dateMap = new Map<string, ChartDataPoint>();
  const seriesInfo: SeriesInfo[] = [];

  // Process each building in the response
  response.forEach((building) => {
    // For each selected degree days type
    selectedTypes.forEach((type) => {
      const seriesKey = `${building.objectName} - ${type.label}`;
      
      // Track series info for legend
      seriesInfo.push({
        key: seriesKey,
        buildingName: building.objectName,
        metricLabel: type.label,
        unit: type.unit,
        functionalTypeCode: type.code,
      });

      // Process each data point
      building.objectAnalyticsDataList.forEach((point) => {
        const dateKey = format(new Date(point.date), 'yyyy-MM-dd');

        if (!dateMap.has(dateKey)) {
          dateMap.set(dateKey, { date: dateKey });
        }

        const dataPoint = dateMap.get(dateKey)!;
        
        // Extract the appropriate degree days value based on type
        let value = 0;
        if (type.code === 'heatingDegreeDays') {
          value = point.degreeDays.heatingDegreeDays;
        } else if (type.code === 'coolingDegreeDays') {
          value = point.degreeDays.coolingDegreeDays;
        } else if (type.code === 'totalDegreeDays') {
          value = point.degreeDays.totalDegreeDays;
        }
        
        dataPoint[seriesKey] = value;
      });
    });
  });

  // Convert map to sorted array
  const chartData = Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  
  return { chartData, seriesInfo };
}

/**
 * Merge two chart datasets by date
 */
export function mergeChartData(
  data1: ChartDataPoint[],
  data2: ChartDataPoint[]
): ChartDataPoint[] {
  const dateMap = new Map<string, ChartDataPoint>();

  // Add all data from first dataset
  data1.forEach((point) => {
    dateMap.set(point.date, { ...point });
  });

  // Merge data from second dataset
  data2.forEach((point) => {
    if (dateMap.has(point.date)) {
      const existing = dateMap.get(point.date)!;
      dateMap.set(point.date, { ...existing, ...point });
    } else {
      dateMap.set(point.date, { ...point });
    }
  });

  // Convert map to sorted array
  return Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));
}
