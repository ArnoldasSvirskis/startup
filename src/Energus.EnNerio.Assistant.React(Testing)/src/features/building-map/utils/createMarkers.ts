import { MapMarker, BuildingConsumption, CoordinateData } from '../types';
import { calculateMarkerRadius, getConsumptionColor } from './calculateMarkerSize';

interface CreateMarkersParams {
  consumptionByBuilding: Map<string, BuildingConsumption>;
  minConsumption: number;
  maxConsumption: number;
  getCoordinates: (address: string) => CoordinateData | null;
}

export function createMarkers({
  consumptionByBuilding,
  minConsumption,
  maxConsumption,
  getCoordinates,
}: CreateMarkersParams): MapMarker[] {
  const markers: MapMarker[] = [];
  const missingCoords = new Set<string>();

  consumptionByBuilding.forEach((val, objectId) => {
    const { address, consumption } = val;
    const coords = getCoordinates(address);

    if (!coords) {
      missingCoords.add(address);
      return;
    }

    markers.push({
      id: objectId,
      buildingName: address,
      address: address,
      latitude: coords.latitude || coords.lat!,
      longitude: coords.longitude || coords.lng!,
      consumption,
      radius: calculateMarkerRadius(consumption, minConsumption, maxConsumption),
      color: getConsumptionColor(consumption, maxConsumption),
    });
  });

  if (missingCoords.size > 0) {
    console.warn(`${missingCoords.size} buildings missing coordinates:`, Array.from(missingCoords).slice(0, 5));
  }

  console.log('Created real data markers:', markers.length);

  return markers;
}
