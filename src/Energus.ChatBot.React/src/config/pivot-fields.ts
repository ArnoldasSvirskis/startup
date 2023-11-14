import { PivotField } from "@/types/pivot-table";
import { BuildingOverview } from "@/hooks/useBuildingOverviewQuery";

// Define all available fields for the pivot table
export const PIVOT_FIELDS: Record<string, PivotField> = {
  building: {
    id: 'building',
    label: 'Building',
    type: 'string',
    category: 'building-info',
    description: 'Building name/address',
    getValue: (building, { buildingData }) => {
      const data = buildingData?.find((b: BuildingOverview) => b.objectName === building);
      return data?.objectName || building;
    },
  },
  area: {
    id: 'area',
    label: 'Area, m²',
    type: 'number',
    category: 'building-info',
    description: 'Building area in square meters',
    getValue: (building, { buildingData }) => {
      const data = buildingData?.find((b: BuildingOverview) => b.objectName === building);
      return data?.totalArea || 0;
    },
    format: (value) => value.toLocaleString(),
  },
  workingHours: {
    id: 'workingHours',
    label: 'Working hours',
    type: 'string',
    category: 'building-info',
    description: 'Working hours schedule',
    getValue: (building, { buildingData }) => {
      const data = buildingData?.find((b: BuildingOverview) => b.objectName === building);
      return data?.workingHours || '7.30-17.30';
    },
    format: (value) => String(value),
  },
  currentYearTotal: {
    id: 'currentYearTotal',
    label: 'Current year, kWh',
    type: 'number',
    category: 'energy-metrics',
    description: 'Energy used this year up to the last full month',
    getValue: (building, { buildingData }) => {
      const data = buildingData?.find((b: BuildingOverview) => b.objectName === building);
      return data?.currentYearEnergyKwh || 0;
    },
    format: (value) => new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value),
  },
  previousYearTotal: {
    id: 'previousYearTotal',
    label: 'Previous Year, kWh',
    type: 'number',
    category: 'energy-metrics',
    description: 'Same number of full months as in Current year',
    getValue: (building, { buildingData }) => {
      const data = buildingData?.find((b: BuildingOverview) => b.objectName === building);
      return data?.previousYearEnergyKwh || 0;
    },
    format: (value) => new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value),
  },
  monthlyAvg: {
    id: 'monthlyAvg',
    label: 'Monthly Average, kWh',
    type: 'number',
    category: 'energy-metrics',
    description: 'Average monthly consumption',
    getValue: (building, { buildingData }) => {
      const data = buildingData?.find((b: BuildingOverview) => b.objectName === building);
      return data?.monthlyEnergyAverageKwh || 0;
    },
    format: (value) => new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value),
  },
  energyPerM2: {
    id: 'energyPerM2',
    label: 'Average kWh per m²',
    type: 'calculated',
    category: 'calculated',
    description: 'Average monthly energy consumption per square meter',
    getValue: (building, { buildingData }) => {
      const data = buildingData?.find((b: BuildingOverview) => b.objectName === building);
      return data?.monthlyEnergyAveragePerSquareMeter || 0;
    },
    format: (value) => value.toFixed(2),
  },
  yearOverYearChange: {
    id: 'yearOverYearChange',
    label: 'YoY Change, %',
    type: 'calculated',
    category: 'calculated',
    description: 'Year-over-year percentage change',
    getValue: (building, { buildingData }) => {
      const data = buildingData?.find((b: BuildingOverview) => b.objectName === building);
      return data?.yearOverYearChangePercent || 0;
    },
    format: (value) => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`,
  },
  heatingDegreeDays: {
    id: 'heatingDegreeDays',
    label: 'Heating Degree Days',
    type: 'calculated',
    category: 'environmental',
    description: 'Year to Date',
    getValue: (building, { buildingData }) => {
      const data = buildingData?.find((b: BuildingOverview) => b.objectName === building);
      return data?.heatingDegreeDays || 0;
    },
    format: (value) => value.toFixed(0),
  },
  coolingDegreeDays: {
    id: 'coolingDegreeDays',
    label: 'Cooling Degree Days',
    type: 'calculated',
    category: 'environmental',
    description: 'Year to Date',
    getValue: (building, { buildingData }) => {
      const data = buildingData?.find((b: BuildingOverview) => b.objectName === building);
      return data?.coolingDegreeDays || 0;
    },
    format: (value) => value.toFixed(0),
  },
};

// Organize fields by category
export const FIELD_CATEGORIES = {
  'building-info': {
    label: 'Building Information',
    fields: Object.values(PIVOT_FIELDS).filter(f => f.category === 'building-info'),
  },
  'energy-metrics': {
    label: 'Energy Metrics',
    fields: Object.values(PIVOT_FIELDS).filter(f => f.category === 'energy-metrics'),
  },
  'environmental': {
    label: 'Environmental Factors',
    fields: Object.values(PIVOT_FIELDS).filter(f => f.category === 'environmental'),
  },
  'calculated': {
    label: 'Calculated Fields',
    fields: Object.values(PIVOT_FIELDS).filter(f => f.category === 'calculated'),
  },
};

// Default configurations
export const DEFAULT_CONFIGS = {
  summary: {
    id: 'summary',
    name: 'Building Summary',
    selectedFields: ['building', 'area', 'workingHours', 'currentYearTotal'],
  },
  performance: {
    id: 'performance',
    name: 'Performance Analysis',
    selectedFields: ['building', 'area', 'energyPerM2', 'yearOverYearChange'],
  },
  detailed: {
    id: 'detailed',
    name: 'Detailed View',
    selectedFields: ['building', 'area', 'workingHours', 'currentYearTotal', 'previousYearTotal', 'energyPerM2', 'yearOverYearChange'],
  },
};
