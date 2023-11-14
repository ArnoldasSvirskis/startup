export type EnergyCategory = 'electricity' | 'heating';

export const ENERGY_CATEGORY_CONFIG = {
  electricity: {
    label: 'Electricity Energy',
    apiType: 'EnergyPowerImported',
    unit: 'kWh'
  },
  heating: {
    label: 'Heating Energy',
    apiType: 'HeatingEnergyConsumption',
    unit: 'kWh'
  }
} as const;
