import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/config/axios';
import { TimeSeriesResponse, TimeSeriesRequest } from '@/types/time-series-api';

interface UseTimeSeriesDataQueryParams {
  customerId: number;
  objectIds: number[];
  functionalType: string;
  from: string;
  to: string;
  enabled?: boolean;
}

export const useTimeSeriesDataQuery = ({
  customerId,
  objectIds,
  functionalType,
  from,
  to,
  enabled = true
}: UseTimeSeriesDataQueryParams) => {
  return useQuery<TimeSeriesResponse>({
    queryKey: ['timeSeriesData', customerId, objectIds, functionalType, from, to],
    enabled: enabled && objectIds.length > 0 && functionalType.length > 0,
    queryFn: async () => {
      const requestBody: TimeSeriesRequest = {
        from,
        to,
        customerId,
        objectIds,
        functionalType
      };
      
      const response = await axiosInstance.post('/v1/object/time-series-data', requestBody);
      console.log('Time Series Data API Response:', response.data);
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
