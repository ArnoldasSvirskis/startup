import { EnergyCategory, ENERGY_CATEGORY_CONFIG } from '@/types/energy-category';

/**
 * Get the API type parameter for the given energy category
 */
export function getEnergyFunctionalType(energyCategory: EnergyCategory): string {
  return ENERGY_CATEGORY_CONFIG[energyCategory].apiType;
}

/**
 * Check if data type toggle should be shown for the given energy category
 * Heating energy doesn't support working/non-working hour splits
 */
export function shouldShowDataTypeToggle(energyCategory: EnergyCategory): boolean {
  return energyCategory === 'electricity';
}

/**
 * Get the energy label for display purposes
 */
export function getEnergyLabel(energyCategory: EnergyCategory): string {
  return energyCategory === 'electricity' ? 'Electricity' : 'Heating Energy';
}

/**
 * Get the full category label for titles
 */
export function getEnergyCategoryLabel(energyCategory: EnergyCategory): string {
  return ENERGY_CATEGORY_CONFIG[energyCategory].label;
}
