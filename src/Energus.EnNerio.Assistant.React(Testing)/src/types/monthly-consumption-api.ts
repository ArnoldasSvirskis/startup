export interface AnalyticsDataPoint {
  date: string; // ISO date string
  aggregation: string; // e.g., "1d" for daily, "1mo" for monthly
  consumption: {
    totalKwh: number;
  };
  degreeDays: {
    heatingDegreeDays: number;
    coolingDegreeDays: number;
    totalDegreeDays: number;
  };
  efficiency: {
    kwhPerSquareMeter: number;
    kwhPerHeatingDegreeDay: number;
    kwhPerCoolingDegreeDay: number;
    kwhPerTotalDegreeDays: number;
  };
}

export interface MonthlyConsumptionData {
  objectId: number;
  objectName: string;
  totalArea: number;
  objectAnalyticsDataList: AnalyticsDataPoint[];
}

export type MonthlyConsumptionResponse = MonthlyConsumptionData[];
