import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/config/axios';

interface DegreeDaysRequest {
  customerId: number;
  objectIds: number[];
  from: string;
  to: string;
  aggregateByYear?: boolean;
  year?: number;
}

interface DegreeDaysDataPoint {
  date: string;
  aggregation: string;
  consumption: null;
  degreeDays: {
    heatingDegreeDays: number;
    coolingDegreeDays: number;
    totalDegreeDays: number;
  };
  efficiency: null;
}

export interface ObjectDegreeDaysResponse {
  objectId: number;
  objectName: string;
  region: string;
  objectAnalyticsDataList: DegreeDaysDataPoint[];
}

export function useObjectDegreeDaysQuery(
  customerId: number,
  objectIds: number[],
  from: string,
  to: string,
  enabled: boolean = true
) {
  return useQuery<ObjectDegreeDaysResponse[]>({
    queryKey: ['object-degree-days', customerId, objectIds, from, to],
    queryFn: async () => {
      const request: DegreeDaysRequest = {
        customerId,
        objectIds,
        from,
        to,
        aggregateByYear: false,
      };

      const response = await axiosInstance.post<ObjectDegreeDaysResponse[]>(
        '/v1/object/object-degree-days',
        request
      );
      return response.data;
    },
    enabled: enabled && objectIds.length > 0,
  });
}
