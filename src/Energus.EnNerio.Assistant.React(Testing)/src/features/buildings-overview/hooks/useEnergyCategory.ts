import { useState, useEffect } from 'react';
import { EnergyCategory } from '@/types/energy-category';

const STORAGE_KEY = 'buildings-overview-energy-category';

/**
 * Hook for managing energy category selection with localStorage persistence
 */
export function useEnergyCategory() {
  const [energyCategory, setEnergyCategory] = useState<EnergyCategory>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return (stored === 'heating' || stored === 'electricity') ? stored : 'electricity';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, energyCategory);
  }, [energyCategory]);

  return {
    energyCategory,
    setEnergyCategory,
    isHeatingEnergy: energyCategory === 'heating',
    isElectricityEnergy: energyCategory === 'electricity'
  };
}
