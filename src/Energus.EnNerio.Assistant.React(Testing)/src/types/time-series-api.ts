// Types for Time Series Data API

export interface TimeSeriesDataPoint {
  time: string; // ISO date string
  value: number;
}

export interface TimeSeriesData {
  functionalType: string;
  aggregationPeriod: string;
  aggregationType: string;
  objectId: number;
  measureUnit: string;
  dataPoints: TimeSeriesDataPoint[];
}

export interface TimeSeriesObject {
  objectId: number;
  objectName: string;
  region: string;
  totalArea: number;
  workingHours: string;
  timeSeriesDataList: TimeSeriesData[];
}

export type TimeSeriesResponse = TimeSeriesObject[];

export interface TimeSeriesRequest {
  from: string; // ISO date string
  to: string; // ISO date string
  customerId: number;
  objectIds: number[];
  functionalType: string;
}

// Helper to convert API measure unit to display format
export function formatMeasureUnit(measureUnit: string): string {
  const unitMap: Record<string, string> = {
    'KilowattHours': 'kWh',
    'MegawattHours': 'MWh',
    'Celsius': '°C',
    'Fahrenheit': '°F',
    'Percent': '%',
    'PartsPerMillion': 'ppm',
    'MetersPerSecond': 'm/s',
  };
  return unitMap[measureUnit] || measureUnit;
}
