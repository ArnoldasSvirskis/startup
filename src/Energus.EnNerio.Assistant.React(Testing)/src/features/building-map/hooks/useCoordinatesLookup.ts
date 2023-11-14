import { useMemo } from 'react';
import { buildingCoordinates } from '../data/building-coordinates';
import { normalizeAddress } from '../utils/normalizeAddress';
import { useGeocodedCoordinates } from './useGeocodedCoordinates';
import { CoordinateData } from '../types';

interface UseCoordinatesLookupParams {
  addresses: string[];
  mapboxToken: string;
}

export function useCoordinatesLookup({ addresses, mapboxToken }: UseCoordinatesLookupParams) {
  // Fast lookup for pre-geocoded coordinates
  const coordsByNormalized = useMemo(() => {
    const map = new Map<string, CoordinateData>();
    Object.values(buildingCoordinates).forEach((c) => {
      map.set(normalizeAddress(c.address), c);
    });
    return map;
  }, []);

  // Filter addresses that need geocoding
  const addressesToGeocode = useMemo(() => {
    return addresses.filter((address) => {
      const normalized = normalizeAddress(address);
      return !coordsByNormalized.has(normalized) && !buildingCoordinates[address];
    });
  }, [addresses, coordsByNormalized]);

  // Geocode missing addresses
  const { geocodedMap, isLoadingGeocoding } = useGeocodedCoordinates(
    addressesToGeocode,
    mapboxToken,
    coordsByNormalized
  );

  const getCoordinates = (address: string): CoordinateData | null => {
    const normalized = normalizeAddress(address);
    const coords = 
      coordsByNormalized.get(normalized) ||
      buildingCoordinates[address] ||
      geocodedMap.get(normalized);
    
    if (!coords) return null;
    
    // Handle different coordinate formats
    const latitude = 'latitude' in coords ? coords.latitude : ('lat' in coords ? coords.lat : undefined);
    const longitude = 'longitude' in coords ? coords.longitude : ('lng' in coords ? coords.lng : undefined);
    
    if (latitude === undefined || longitude === undefined) return null;
    
    return {
      latitude,
      longitude,
      lat: latitude,
      lng: longitude,
      address: 'address' in coords ? coords.address : address,
      city: 'city' in coords ? coords.city : undefined,
    };
  };

  return {
    getCoordinates,
    isLoadingGeocoding,
    missingCount: addressesToGeocode.length,
  };
}
