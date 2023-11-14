import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/config/axios';
import { MonthlyConsumptionResponse } from '@/types/monthly-consumption-api';

interface UseMonthlyConsumptionParams {
  customerId: number;
  from: string;
  to: string;
  energyFunctionalType?: string;
  enabled?: boolean;
}

export function useMonthlyConsumptionQuery({ 
  customerId, 
  from, 
  to,
  energyFunctionalType = 'EnergyPowerImported',
  enabled = true
}: UseMonthlyConsumptionParams) {
  return useQuery({
    queryKey: ['monthly-energy-data', customerId, from, to, energyFunctionalType],
    enabled,
    queryFn: async () => {
      const { data } = await axiosInstance.get<MonthlyConsumptionResponse>(
        '/v1/object/monthly-energy-data',
        {
          params: {
            CustomerId: customerId,
            From: from,
            To: to,
            EnergyFunctionalType: energyFunctionalType,
          },
        }
      );
      console.log('Monthly Energy Data API Response:', data);
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
}
