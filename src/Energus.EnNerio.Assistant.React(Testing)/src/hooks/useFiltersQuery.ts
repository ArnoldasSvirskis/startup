import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../config/axios';

interface Filter {
  customerId: number;
  eseObjectId: number;
  eseDeviceId: number;
  customerName: string;
  deviceName: string;
  objectName: string;
  deviceType: string;
  objectAddress: string;
  region: string;
}

const fetchFilters = async (customerId?: number): Promise<Filter[]> => {

  try {
    const response = await axiosInstance.get('/v1/analytics/filters', {
      params: {
        measurement: 'EnergyPowerUsage',
        customerId: customerId
      }
    });

    return response.data;
  } catch (error) {

    throw error;
  }
};

export const useFiltersQuery = (customerId?: number) => {
  return useQuery({
    queryKey: ['filters', customerId],
    queryFn: () => fetchFilters(customerId),
    retry: 2,
    retryDelay: (attemptIndex: number) => {

      return Math.min(1000 * 2 ** attemptIndex, 10000);
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false, 
  });
}; 
