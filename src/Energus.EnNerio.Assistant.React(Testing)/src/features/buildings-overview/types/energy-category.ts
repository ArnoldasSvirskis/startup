/**
 * Type definitions specific to energy category features
 */

export interface EnergyCategoryState {
  energyCategory: 'electricity' | 'heating';
  energyFunctionalType: string;
  showDataTypeToggle: boolean;
  energyLabel: string;
}
