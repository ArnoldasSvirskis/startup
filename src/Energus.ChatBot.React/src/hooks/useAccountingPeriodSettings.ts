import { useState, useEffect } from 'react';

const STORAGE_KEY = 'map_settings';

export interface MapSettings {
  mapboxToken: string;
}

const DEFAULT_SETTINGS: MapSettings = {
  mapboxToken: 'pk.eyJ1IjoiYXJub2xkYXNtYWthcm9uYXMiLCJhIjoiY21oYnI3MDA5MXdnbTJrcGNzM2luN284dCJ9.ftOr-OiGnmoA5JAebjOeOg',
};

export const useMapSettings = () => {
  const [settings, setSettings] = useState<MapSettings>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateSettings = (newSettings: Partial<MapSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  return {
    settings,
    updateSettings,
  };
};

// Backward compatibility export
export const useAccountingPeriodSettings = useMapSettings;
