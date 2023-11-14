import { useQuery } from '@tanstack/react-query';

import axiosInstance from '../config/axios';


export enum DataDomain {
  EnergyConsumption = 'EnergyConsumption',
  Heating = 'Heating',
  Ventilation = 'Ventilation',
  AirConditioning = 'AirConditioning',
  Lighting = 'Lighting',
  GasConsumption = 'GasConsumption',
  WaterConsumption = 'WaterConsumption',
  OutdoorLighting = 'OutdoorLighting',
  Refrigeration = 'Refrigeration'
}


export interface Device {
  group: DataDomain;
  count: number;
}


export interface BuildingInfo {
  objectNumber: string;
  objectName: string;
  address: string;
  workSchedule: string;
  areaSquare: number;
  areaCubical: number;
  utilityArea: number;
  devices: Device[];
}

interface QueryOptions {
  enabled?: boolean;
  onSuccess?: (data: BuildingInfo[]) => void;
  onError?: (error: unknown) => void; // Changed from any to unknown
  staleTime?: number;
  gcTime?: number;
}


const fetchBuildingInformation = async (customerId: number): Promise<BuildingInfo[]> => {
  try {
    const response = await axiosInstance.get('/v1/analytics/building-information', {
      params: { customerId },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const useBuildingInformationQuery = (customerId: number, options: QueryOptions = {}) => {
  return useQuery<BuildingInfo[]>({
    queryKey: ['buildingInformation', customerId],
    queryFn: () => fetchBuildingInformation(customerId),
    retry: 2,
    retryDelay: (attemptIndex: number) => {
      return Math.min(1000 * 2 ** attemptIndex, 10000);
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    ...options
  });
}; 
