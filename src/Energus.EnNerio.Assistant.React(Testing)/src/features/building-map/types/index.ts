export interface MapMarker {
  id: string;
  buildingName: string;
  address: string;
  latitude: number;
  longitude: number;
  consumption: number;
  radius: number;
  color: string;
}

export interface BuildingConsumption {
  address: string;
  consumption: number;
}

export interface CoordinateData {
  latitude?: number;
  longitude?: number;
  lat?: number;
  lng?: number;
  address: string;
  city?: string;
}

export interface UseMapDataParams {
  customerId: number;
  year: number;
  mapboxToken: string;
}

export interface UseMapDataReturn {
  markers: MapMarker[];
  isLoading: boolean;
  isLoadingGeocoding: boolean;
  error: Error | null;
  isFallback: boolean;
}
