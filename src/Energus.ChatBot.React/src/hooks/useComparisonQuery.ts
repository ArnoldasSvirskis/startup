import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../config/axios';

// Types matching the backend models
export interface ComparisonData {
  buildingName: string;
  eseObjectId: number;
  currentValue: number | null;
  previousValue: number | null;
  changePercentage: number | null;
}

export interface GetComparisonDataResponse {
  comparisonData: ComparisonData[];
  customerId: number;
  measurement: string;
  year: number;
  comparisonType: ComparisonType;
}

export const ComparisonType = {
  ThisYearOverLastYear: 1,
  ThisYearOverLastYearQuarter: 2,
  TodayOverYesterday: 3,
  TodayOverSameDayLastWeek: 4,
  TodayOverSameDayLastYear: 5,
  ThisWeekOverLastWeek: 6,
  ThisWeekOverSameWeekLastYear: 7,
  ThisMonthOverLastMonth: 8,
  ThisMonthOverSameMonthLastYear: 9,
  Last24HoursOverPrevious24Hours: 10,
  Last7DaysOverPrevious7Days: 11,
  Last4WeeksOverPrevious4Weeks: 12,
  Last12MonthsOverPrevious12Months: 13,
  Last3Years: 14,
} as const;

export type ComparisonType = typeof ComparisonType[keyof typeof ComparisonType];

export const comparisonTypeLabels: Record<number, string> = {
  [ComparisonType.ThisYearOverLastYear]: 'Current Year YTD over Selected Year YTD',
  [ComparisonType.ThisYearOverLastYearQuarter]: 'This Year over Selected Year (Quarter)',
  [ComparisonType.TodayOverYesterday]: 'Today over Yesterday',
  [ComparisonType.TodayOverSameDayLastWeek]: 'Today over Same Day Last Week',
  [ComparisonType.TodayOverSameDayLastYear]: 'Today over Same Day in Selected Year',
  [ComparisonType.ThisWeekOverLastWeek]: 'This Week over Last Week',
  [ComparisonType.ThisWeekOverSameWeekLastYear]: 'This Week over Same Week in Selected Year',
  [ComparisonType.ThisMonthOverLastMonth]: 'This Month over Last Month',
  [ComparisonType.ThisMonthOverSameMonthLastYear]: 'This Month over Same Month in Selected Year',
  [ComparisonType.Last24HoursOverPrevious24Hours]: 'Last 24 Hours over Previous 24 Hours',
  [ComparisonType.Last7DaysOverPrevious7Days]: 'Last 7 Days over Previous 7 Days',
  [ComparisonType.Last4WeeksOverPrevious4Weeks]: 'Last 4 Weeks over Previous 4 Weeks',
  [ComparisonType.Last12MonthsOverPrevious12Months]: 'Last 12 Months over Previous 12 Months',
  [ComparisonType.Last3Years]: 'Last 3 Years ending in Selected Year'
};

interface QueryOptions {
  enabled?: boolean;
  onSuccess?: (data: GetComparisonDataResponse) => void;
  onError?: (error: unknown) => void;
  staleTime?: number;
  gcTime?: number;
}

interface UseComparisonQueryParams {
  customerId: number;
  measurement: string;
  year: number;
  comparisonType: ComparisonType;
}

const fetchComparisonData = async (params: UseComparisonQueryParams): Promise<GetComparisonDataResponse> => {
  try {
    const response = await axiosInstance.get('/v1/analytics/comparison', {
      params: {
        customerId: params.customerId,
        measurement: params.measurement,
        year: params.year,
        comparisonType: params.comparisonType
      }
    });
    
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const useComparisonQuery = (params: UseComparisonQueryParams, options: QueryOptions = {}) => {
  return useQuery({
    queryKey: ['comparisonData', params],
    queryFn: () => fetchComparisonData(params),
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
