// Types for Energy Power Imported Data API

export interface AnalyticsDataPoint {
  date: string; // ISO date string
  aggregation: string; // e.g., "1mo"
  consumption: {
    totalKwh: number;
  };
  degreeDays: {
    heatingDegreeDays: number;
    coolingDegreeDays: number;
    totalDegreeDays: number;
  } | null;
  efficiency: {
    kwhPerSquareMeter: number;
    kwhPerHeatingDegreeDay: number;
    kwhPerCoolingDegreeDay: number;
    kwhPerTotalDegreeDays: number;
  } | null;
}

export interface EnergyPowerData {
  objectId: string;
  objectName: string;
  objectAnalyticsDataList: AnalyticsDataPoint[];
}

export interface EnergyPowerImportedResponse {
  fullYearMonthlyEnergyData: EnergyPowerData[];
  fullYearMonthlyWorkingHoursEnergyData: EnergyPowerData[];
  fullYearMonthlyNonWorkingHoursEnergyData: EnergyPowerData[];
}

export type EnergyDataType = 'full' | 'working' | 'nonWorking';
