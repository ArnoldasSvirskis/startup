import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/config/axios';
import { EnergyPowerImportedResponse } from '@/types/energy-api';

interface UseEnergyPowerImportedQueryParams {
  customerId: number;
  year: number;
  energyFunctionalType?: string;
  enabled?: boolean;
}

export const useEnergyPowerImportedQuery = ({
  customerId,
  year,
  energyFunctionalType = 'EnergyPowerImported',
  enabled = true
}: UseEnergyPowerImportedQueryParams) => {
  return useQuery<EnergyPowerImportedResponse>({
    queryKey: ['energyPowerImported', customerId, year, energyFunctionalType],
    enabled,
    queryFn: async () => {
      const response = await axiosInstance.get('/v1/object/full-year-monthly-energy-data', {
        params: {
          customerId,
          year,
          energyFunctionalType
        }
      });
      console.log('Energy Power Imported API Response:', response.data);
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
