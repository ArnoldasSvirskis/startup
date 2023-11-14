import { useState, useEffect } from 'react';

interface CollapsibleState {
  [key: string]: boolean;
}

const STORAGE_KEY = 'buildings-overview-collapsed-sections';

const DEFAULT_STATE: CollapsibleState = {
  summary: false,
  portfolio: false,
  consumption: false,
  heatmap: false,
};

export function useCollapsibleSections() {
  const [collapsedSections, setCollapsedSections] = useState<CollapsibleState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? { ...DEFAULT_STATE, ...JSON.parse(stored) } : DEFAULT_STATE;
    } catch {
      return DEFAULT_STATE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(collapsedSections));
    } catch {
      // Silent fail if localStorage is unavailable
    }
  }, [collapsedSections]);

  const toggleSection = (sectionId: string) => {
    setCollapsedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const isCollapsed = (sectionId: string) => collapsedSections[sectionId] ?? false;

  return { toggleSection, isCollapsed };
}
