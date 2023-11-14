import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../config/axios';

export interface BuildingOverview {
  objectId: number;
  objectName: string;
  totalArea: number;
  energyPerSquareMeter: number;
  yearOverYearChangePercent: number;
  workingHours: string;
  previousYearEnergyKwh: number;
  currentYearEnergyKwh: number;
  monthlyEnergyAverageKwh: number;
  coolingDegreeDays: number;
  heatingDegreeDays: number;
}

interface QueryOptions {
  enabled?: boolean;
  onSuccess?: (data: BuildingOverview[]) => void;
  onError?: (error: unknown) => void;
  staleTime?: number;
  gcTime?: number;
}

const fetchBuildingOverview = async (customerId: number): Promise<BuildingOverview[]> => {
  try {
    const response = await axiosInstance.get(`/v1/object/overview?customerId=${customerId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const useBuildingOverviewQuery = (customerId: number, options: QueryOptions = {}) => {
  return useQuery({
    queryKey: ['buildingOverview', customerId],
    queryFn: () => fetchBuildingOverview(customerId),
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
