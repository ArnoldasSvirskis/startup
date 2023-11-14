// Domain types for Buildings Overview feature

export interface BuildingMonthlyData {
  [building: string]: {
    [month: number]: number;
  };
}

export interface BuildingSummary {
  total: number;
  min: number;
  max: number;
  changes: Record<number, MonthChange>;
}

export interface MonthChange {
  value: number;
  change: number;
  isSignificant: boolean;
}

export interface BuildingSummaries {
  [building: string]: BuildingSummary;
}

export interface ConsumptionMetric {
  building: string;
  consumption: number;
  perM2: number;
  area: number;
}

export interface ConsumptionPerDDMetric {
  building: string;
  consumption: number;
  degreeDays: number;
  perDD: number;
}

export interface MonthInfo {
  index: number;
  name: string;
}

export interface BuildingSummaryData {
  building: string;
  area: number;
  workingHours: string;
  currentYearTotal: number;
  prevYearTotal: number;
  monthlyAvg: number;
}

export type DegreeDaysType = 'heating' | 'cooling';

export interface PortfolioConsumptionData {
  month: string;
  consumption: number;
  heatingDegreeDays: number;
  coolingDegreeDays: number;
}

export interface DeltaData {
  [building: string]: {
    [month: number]: number;
  };
}
