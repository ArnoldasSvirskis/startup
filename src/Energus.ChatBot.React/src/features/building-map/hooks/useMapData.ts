import { useMemo } from 'react';
import { UseMapDataParams, UseMapDataReturn, MapMarker } from '../types';
import { useEnergyDataForMap } from './useEnergyDataForMap';
import { useCoordinatesLookup } from './useCoordinatesLookup';
import { createMarkers } from '../utils/createMarkers';

// Re-export MapMarker for backward compatibility
export type { MapMarker };

export function useMapData({ 
  customerId, 
  year, 
  mapboxToken 
}: UseMapDataParams): UseMapDataReturn {
  // Fetch and process energy data
  const {
    consumptionByBuilding,
    consumptionRange,
    uniqueAddresses,
    hasAnyEnergy,
    isLoading: isLoadingEnergy,
    error: energyError,
  } = useEnergyDataForMap({ customerId, year });

  // Get coordinates for buildings
  const { getCoordinates, isLoadingGeocoding } = useCoordinatesLookup({
    addresses: uniqueAddresses,
    mapboxToken,
  });

  // Create markers
  const markers = useMemo(() => {
    // Only create markers if we have real data
    if (!hasAnyEnergy || !consumptionByBuilding || !consumptionRange) {
      return [];
    }

    // Create markers from real data
    const realMarkers = createMarkers({
      consumptionByBuilding,
      minConsumption: consumptionRange.min,
      maxConsumption: consumptionRange.max,
      getCoordinates,
    });

    return realMarkers;
  }, [hasAnyEnergy, consumptionByBuilding, consumptionRange, getCoordinates]);

  const isFallback = false;

  console.log('useMapData:', { 
    markersCount: markers.length,
    isFallback,
    isLoading: isLoadingEnergy,
    isLoadingGeocoding,
    energyError
  });

  return {
    markers,
    isLoading: isLoadingEnergy,
    isLoadingGeocoding,
    error: energyError,
    isFallback,
  };
}
