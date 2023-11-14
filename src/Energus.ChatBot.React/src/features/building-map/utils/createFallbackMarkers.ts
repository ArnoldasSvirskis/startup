import { MapMarker } from '../types';
import { buildingCoordinates } from '../data/building-coordinates';
import { calculateMarkerRadius, getConsumptionColor } from './calculateMarkerSize';

export function createFallbackMarkers(): MapMarker[] {
  const fallbackMarkers: MapMarker[] = [];
  const addresses = Object.keys(buildingCoordinates);
  
  // Generate reasonable consumption values for demo
  const baseConsumptions = [50000, 75000, 120000, 180000, 250000, 320000, 450000, 600000];
  const maxConsumption = Math.max(...baseConsumptions) + 50000;
  const minConsumption = Math.min(...baseConsumptions);
  
  addresses.forEach((address, idx) => {
    const coords = buildingCoordinates[address];
    const consumption = baseConsumptions[idx % baseConsumptions.length] + Math.random() * 50000;
    
    fallbackMarkers.push({
      id: `fallback-${idx}`,
      buildingName: coords.city + ' Building ' + (idx + 1),
      address: coords.address,
      latitude: coords.latitude,
      longitude: coords.longitude,
      consumption,
      radius: calculateMarkerRadius(consumption, minConsumption, maxConsumption),
      color: getConsumptionColor(consumption, maxConsumption),
    });
  });
  
  console.log('Using fallback markers:', fallbackMarkers.length);
  return fallbackMarkers;
}
