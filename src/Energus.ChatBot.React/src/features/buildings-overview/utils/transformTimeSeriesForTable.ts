import { format } from 'date-fns';
import { SeriesInfo } from './transformTimeSeriesData';

export interface TableDataRow {
  id: string;
  timestamp: string;
  timestampDate: Date;
  value: number;
  unit: string;
  buildingName: string;
  metricLabel: string;
  status: 'Normal' | 'Warning' | 'Error';
}

interface ChartDataPoint {
  date: string;
  [key: string]: string | number;
}

/**
 * Transform time series chart data into flat table format
 */
export function transformTimeSeriesForTable(
  chartData: ChartDataPoint[],
  seriesInfo: SeriesInfo[]
): TableDataRow[] {
  const rows: TableDataRow[] = [];

  chartData.forEach((dataPoint) => {
    seriesInfo.forEach((series) => {
      const value = dataPoint[series.key];
      
      if (typeof value === 'number') {
        const timestampDate = new Date(dataPoint.date);
        
        rows.push({
          id: `${dataPoint.date}-${series.key}`,
          timestamp: format(timestampDate, 'yyyy-MM-dd HH:mm:ss'),
          timestampDate,
          value,
          unit: series.unit,
          buildingName: series.buildingName,
          metricLabel: series.metricLabel,
          status: 'Normal',
        });
      }
    });
  });

  return rows.sort((a, b) => b.timestampDate.getTime() - a.timestampDate.getTime());
}
