// Types for Building Analysis feature

export type DataDomain = 'Microclimate' | 'Electricity Consumption' | 'Outdoor';

export interface DomainDataPoint {
  date: string;
  value: number;
  domain: DataDomain;
}

export interface BuildingTimeSeriesData {
  building: string;
  dateRange: {
    from: Date;
    to: Date;
  };
  domains: DataDomain[];
  data: DomainDataPoint[];
}

export interface ChartDataPoint {
  date: string;
  [key: string]: string | number; // Dynamic keys for each domain
}
