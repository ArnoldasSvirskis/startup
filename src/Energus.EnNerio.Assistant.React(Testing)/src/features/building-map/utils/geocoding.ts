import { normalizeAddress } from './normalizeAddress';

interface GeocodedCoords {
  lat: number;
  lng: number;
}

// In-memory cache
const memoryCache = new Map<string, GeocodedCoords | null>();

// LocalStorage cache key
const CACHE_KEY = 'mapbox_geocoding_cache';

function getLocalStorageCache(): Map<string, GeocodedCoords | null> {
  try {
    const stored = localStorage.getItem(CACHE_KEY);
    if (stored) {
      const obj = JSON.parse(stored);
      return new Map(Object.entries(obj));
    }
  } catch (error) {
    console.warn('Failed to load geocoding cache:', error);
  }
  return new Map();
}

function saveToLocalStorage(cache: Map<string, GeocodedCoords | null>) {
  try {
    const obj = Object.fromEntries(cache);
    localStorage.setItem(CACHE_KEY, JSON.stringify(obj));
  } catch (error) {
    console.warn('Failed to save geocoding cache:', error);
  }
}

// Initialize memory cache from localStorage
const lsCache = getLocalStorageCache();
lsCache.forEach((value, key) => {
  memoryCache.set(key, value);
});

export async function geocodeAddress(
  address: string,
  token: string
): Promise<GeocodedCoords | null> {
  const normalized = normalizeAddress(address);
  
  // Check memory cache first
  if (memoryCache.has(normalized)) {
    return memoryCache.get(normalized) || null;
  }

  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
      address
    )}.json?access_token=${token}&country=lt&limit=1`;

    const response = await fetch(url);
    
    if (!response.ok) {
      console.warn(`Geocoding failed for "${address}": ${response.status}`);
      memoryCache.set(normalized, null);
      return null;
    }

    const data = await response.json();
    
    if (data.features && data.features.length > 0) {
      const [lng, lat] = data.features[0].center;
      const coords = { lat, lng };
      
      // Store in both caches
      memoryCache.set(normalized, coords);
      saveToLocalStorage(memoryCache);
      
      return coords;
    }

    // No results found
    memoryCache.set(normalized, null);
    saveToLocalStorage(memoryCache);
    return null;
  } catch (error) {
    console.error(`Geocoding error for "${address}":`, error);
    return null;
  }
}
