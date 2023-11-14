import { useQuery } from '@tanstack/react-query';
import axiosInstance from '@/config/axios';

export interface BuildingOverviewData {
  objectId: number;
  objectName: string;
  totalArea: number;
  monthlyEnergyAveragePerSquareMeter: number;
  yearOverYearChangePercent: number;
  workingHours: string;
  previousYearEnergyKwh: number;
  currentYearEnergyKwh: number;
  monthlyEnergyAverageKwh: number;
  coolingDegreeDays: number;
  heatingDegreeDays: number;
}

export type BuildingOverviewDataResponse = BuildingOverviewData[];

interface UseBuildingOverviewDataQueryParams {
  customerId: number;
  energyFunctionalType?: string;
}

export const useBuildingOverviewDataQuery = ({
  customerId,
  energyFunctionalType = 'EnergyPowerImported'
}: UseBuildingOverviewDataQueryParams) => {
  return useQuery<BuildingOverviewDataResponse>({
    queryKey: ['buildingOverviewData', customerId, energyFunctionalType],
    queryFn: async () => {
      const response = await axiosInstance.get('/v1/object/overview-data', {
        params: {
          customerId,
          energyFunctionalType
        }
      });
      console.log('Building Overview Data API Response:', response.data);
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
