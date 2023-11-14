import { useState, useEffect } from 'react';
import { geocodeAddress } from '../utils/geocoding';
import { normalizeAddress } from '../utils/normalizeAddress';

interface GeocodedCoords {
  lat: number;
  lng: number;
}

export function useGeocodedCoordinates(
  addresses: string[],
  token: string,
  preGeocodedMap: Map<string, any>
) {
  const [geocodedMap, setGeocodedMap] = useState<Map<string, GeocodedCoords>>(new Map());
  const [isLoadingGeocoding, setIsLoadingGeocoding] = useState(false);

  useEffect(() => {
    if (!token || addresses.length === 0) return;

    // Filter addresses that need geocoding
    const toGeocode = addresses.filter((addr) => {
      const normalized = normalizeAddress(addr);
      return !preGeocodedMap.has(normalized) && !geocodedMap.has(normalized);
    });

    if (toGeocode.length === 0) return;

    let isCancelled = false;
    setIsLoadingGeocoding(true);

    const geocodeSequentially = async () => {
      const newMap = new Map(geocodedMap);
      let geocodedCount = 0;

      for (const address of toGeocode) {
        if (isCancelled) break;

        const coords = await geocodeAddress(address, token);
        if (coords) {
          newMap.set(normalizeAddress(address), coords);
          geocodedCount++;
        }

        // Small delay to avoid rate limits
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      if (!isCancelled) {
        setGeocodedMap(newMap);
        setIsLoadingGeocoding(false);
        if (geocodedCount > 0) {
          console.log(`Geocoded ${geocodedCount} addresses`);
        }
      }
    };

    geocodeSequentially();

    return () => {
      isCancelled = true;
    };
  }, [addresses, token, preGeocodedMap, geocodedMap]);

  return { geocodedMap, isLoadingGeocoding };
}
