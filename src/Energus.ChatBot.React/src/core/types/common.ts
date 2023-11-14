export type SortDirection = 'asc' | 'desc';

export type SortConfig = {
  key: string;
  direction: SortDirection;
} | null;

export type TrendType = 'up' | 'down' | 'flat';

export type ChangeIndicatorData = {
  value: number;
  change: number;
  isSignificant: boolean;
  trendScore?: number;
};
