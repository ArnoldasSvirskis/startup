// Pivot table configuration types

export type FieldType = 'string' | 'number' | 'calculated';

export type FieldCategory = 
  | 'building-info' 
  | 'energy-metrics' 
  | 'environmental'
  | 'calculated';

export interface PivotField {
  id: string;
  label: string;
  type: FieldType;
  category: FieldCategory;
  description?: string;
  getValue: (building: string, data: any) => string | number | null;
  format?: (value: any) => string;
}

export interface PivotTableConfig {
  id: string;
  name: string;
  selectedFields: string[]; // Array of field IDs
  createdAt: Date;
  updatedAt: Date;
}
