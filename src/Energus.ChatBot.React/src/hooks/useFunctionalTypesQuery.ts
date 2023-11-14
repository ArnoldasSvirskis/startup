import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/config/axios';
import { FunctionalTypesResponse } from '@/types/functional-types-api';

interface UseFunctionalTypesQueryParams {
  objectIds: number[];
  enabled?: boolean;
}

export const useFunctionalTypesQuery = ({
  objectIds,
  enabled = true,
}: UseFunctionalTypesQueryParams) => {
  return useQuery<FunctionalTypesResponse>({
    queryKey: ['functionalTypes', objectIds],
    enabled: enabled && objectIds.length > 0,
    queryFn: async () => {
      const response = await axiosInstance.post(
        '/v1/object/common-functional-types',
        { objectIds }
      );
      console.log('Functional Types API Response:', response.data);
      return response.data;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
};
