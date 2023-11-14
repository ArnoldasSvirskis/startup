import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../config/axios';

const fetchDeviceGroups = async (customerId: string): Promise<string[]> => {

  try {
    const response = await axiosInstance.get('/v1/analytics/device-groups', {
      params: {
        customerId: customerId
      }
    });

    return response.data;
  } catch (error) {
    console.error('❌ Error fetching device groups:', error);
    throw error;
  }
};

export const useDeviceGroupsQuery = (customerId: string) => {
  return useQuery({
    queryKey: ['deviceGroups', customerId],
    queryFn: () => fetchDeviceGroups(customerId),
    enabled: !!customerId,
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
