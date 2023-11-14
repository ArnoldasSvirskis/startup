import { useState, useEffect } from 'react';

const STORAGE_KEY = 'buildings-overview-panel-sizes';
const DEFAULT_SIZES = [50, 50];

export function useResizablePanels() {
  const [panelSizes, setPanelSizes] = useState<number[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_SIZES;
    } catch {
      return DEFAULT_SIZES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(panelSizes));
    } catch {
      // Silent fail if localStorage is unavailable
    }
  }, [panelSizes]);

  return { panelSizes, setPanelSizes };
}
