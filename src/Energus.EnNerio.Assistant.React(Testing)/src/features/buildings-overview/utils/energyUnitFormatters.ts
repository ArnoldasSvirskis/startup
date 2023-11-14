import { EnergyCategory } from '@/types/energy-category';

/**
 * Get the appropriate energy unit based on energy category
 */
export function getEnergyUnit(energyCategory: EnergyCategory): string {
  return energyCategory === 'heating' ? 'MWh' : 'kWh';
}

/**
 * Get the per-square-meter unit based on energy category
 */
export function getPerM2Unit(energyCategory: EnergyCategory): string {
  return energyCategory === 'heating' ? 'MWh/m²' : 'kWh/m²';
}

/**
 * Get the per-degree-day unit based on energy category
 */
export function getPerDDUnit(energyCategory: EnergyCategory): string {
  return energyCategory === 'heating' ? 'MWh/DD' : 'kWh/DD';
}

/**
 * Check if the energy category is heating energy
 */
export function isHeatingEnergy(energyCategory: EnergyCategory): boolean {
  return energyCategory === 'heating';
}
