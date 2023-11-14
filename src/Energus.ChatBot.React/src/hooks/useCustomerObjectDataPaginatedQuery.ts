import { useInfiniteQuery } from '@tanstack/react-query';
import axiosInstance from '../config/axios';

export interface ObjectData {
  objectId?: number;
  eseObjectId: number;
  objectName?: string;
  name: string;
  address: string;
  region: string;
  weeklyMeasuredValues?: Array<{
    year: number;
    week: number;
    value: number | null;
  }>;
  weeklyMeasures: Array<{
    year: number;
    month: number;
    week: number;
    value: number;
    deltaValue: number;
    deltaPercentageValue: number;
    trendScore: number;
  }>;
  minMaxValues?: Array<{
    year: string;
    min: number;
    max: number;
  }>;
}

export interface GetCustomerObjectTableDataResponse {
  objectData: ObjectData[];
}

export interface UseCustomerObjectDataPaginatedQueryParams {
  deviceGroups?: string[];
  selectedObjectIds?: number[];
  pageSize?: number;
}

export interface PaginatedCustomerObjectData extends GetCustomerObjectTableDataResponse {
  hasNextPage: boolean;
  page: number;
  pageSize: number;
  totalPages?: number;
}


const fetchCustomerObjectDataPaginated = async (
  params: UseCustomerObjectDataPaginatedQueryParams & { page: number }
): Promise<PaginatedCustomerObjectData> => {
  const customerId = 134;
  const measurement = 'EnergyPowerUsage';
  const pageSize = params.pageSize || 8;
  

  
  
  const queryParams = new URLSearchParams();
  queryParams.append('page', params.page.toString());
  queryParams.append('pageSize', pageSize.toString());
  
  if (params.deviceGroups && params.deviceGroups.length > 0) {
    queryParams.append('deviceGroups', params.deviceGroups.join(','));

  }
  if (params.selectedObjectIds && params.selectedObjectIds.length > 0) {
    const objectIdsString = params.selectedObjectIds.join(',');
    const objectIdsBase64 = btoa(objectIdsString);
    queryParams.append('objectIds', objectIdsBase64);

  }
  
  const url = `/v1/analytics/customer/objects/${customerId}/${measurement}/paginated?${queryParams.toString()}`;
  console.log('🔎 Fetch Paginated URL:', url);
  const response = await axiosInstance.get<GetCustomerObjectTableDataResponse>(url);
  console.log('🔎 Paginated response status:', response.status, 'objects:', response.data?.objectData?.length ?? 0);

  
  
  const hasData = response.data.objectData && response.data.objectData.length > 0;
  const hasWeeklyData = hasData && response.data.objectData.some(obj => 
    (obj.weeklyMeasuredValues && obj.weeklyMeasuredValues.length > 0) || 
    (obj.weeklyMeasures && obj.weeklyMeasures.length > 0)
  );
  
  
  const totalWeeklyRecords = response.data.objectData?.reduce((sum, obj) => 
    sum + ((obj.weeklyMeasuredValues?.length || 0) + (obj.weeklyMeasures?.length || 0)), 0
  ) || 0;
  const hasNextPage = totalWeeklyRecords >= pageSize;
  
  return {
    ...response.data,
    hasNextPage,
    page: params.page,
    pageSize
  };
};


export const useCustomerObjectDataPaginatedQuery = (
  params?: UseCustomerObjectDataPaginatedQueryParams,
  options?: { enabled?: boolean }
) => {
  return useInfiniteQuery<PaginatedCustomerObjectData>({
    queryKey: ['customerObjectDataPaginated', params],
    queryFn: ({ pageParam = 0 }) => fetchCustomerObjectDataPaginated({
      ...params,
      page: pageParam as number
    }),
    getNextPageParam: (lastPage: PaginatedCustomerObjectData) => {
      return lastPage.hasNextPage ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 0,
    enabled: options?.enabled ?? true,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (renamed from cacheTime)
  });
};


export const clearCustomerObjectDataPaginatedCache = (queryClient: any) => {
  queryClient.removeQueries({ queryKey: ['customerObjectDataPaginated'] });

};


export const flattenPaginatedData = (pages: PaginatedCustomerObjectData[] | undefined): GetCustomerObjectTableDataResponse | null => {
  if (!pages || pages.length === 0) return null;
  

  
  const firstPage = pages[0];
  const allObjectData = new Map<number, ObjectData>();
  
  
  pages.forEach((page, pageIndex) => {
    if (page.objectData?.length > 0) {
    }
    page.objectData?.forEach(obj => {
      const objectKey = obj.eseObjectId || obj.objectId || 0;
      if (allObjectData.has(objectKey)) {
        
        const existingObj = allObjectData.get(objectKey)!;
        existingObj.weeklyMeasuredValues = [...(existingObj.weeklyMeasuredValues || []), ...(obj.weeklyMeasuredValues || [])];
        existingObj.weeklyMeasures = [...(existingObj.weeklyMeasures || []), ...(obj.weeklyMeasures || [])];
      } else {
        
        allObjectData.set(objectKey, { ...obj });
      }
    });
  });
  
  const result = {
    objectData: Array.from(allObjectData.values())
  };
  

  
  return result;
}; 
