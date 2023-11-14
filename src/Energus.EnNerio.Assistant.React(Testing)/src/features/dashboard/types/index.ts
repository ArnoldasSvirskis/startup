export interface PortfolioYoYMetric {
  currentYearTotal: number;
  previousYearTotal: number;
  percentageChange: number;
  trendType: 'up' | 'down' | 'flat';
}

export interface BuildingYoYMetric {
  buildingName: string;
  currentYearValue: number;
  previousYearValue: number;
  percentageChange: number;
}

export interface BuildingPerM2Metric {
  buildingName: string;
  consumption: number;
  kwhPerM2: number;
  area: number;
}

export interface MonthlyTrendData {
  month: string;
  currentYear: number;
  previousYear: number;
  percentageChange: number;
  hasSignificantChange: boolean;
}
