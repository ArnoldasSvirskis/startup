export type BuildingComparison = {
  building: string;
  id: number;
  rowKey: string;
  yearData: { [year: number]: number };
  differences: { years: string; numeric: number; percentage: number | undefined }[];
};

export type ComparisonFilters = {
  selectedYears: number[];
  selectedMonth: string;
};
