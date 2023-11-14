import { Card } from '@/components/ui/card';
import { LoadingSpinner } from '@/core/components/LoadingSpinner';
import { TrendIndicator } from '@/core/components/TrendIndicator';
import { TrendType } from '@/core/types/common';
import { formatNumber } from '@/core/utils/formatters';
import { useAfterHoursShare } from '../hooks/useAfterHoursShare';

interface AfterHoursShareCardProps {
  customerId: number;
}

export function AfterHoursShareCard({ customerId }: AfterHoursShareCardProps) {
  const { metric, isLoading } = useAfterHoursShare({ customerId });

  if (isLoading) {
    return (
      <Card className="p-6 flex items-center justify-center">
        <LoadingSpinner />
      </Card>
    );
  }

  const trendColor = metric.trendType === 'up' 
    ? 'text-rose-600' 
    : metric.trendType === 'down' 
    ? 'text-emerald-600' 
    : 'text-muted-foreground';

  return (
    <Card className="p-6">
      <h3 className="text-sm font-inter font-medium text-muted-foreground">
        After-Hours Share
      </h3>
      <div className="flex items-baseline gap-2 mt-2">
        <p className="text-2xl font-inter font-bold text-foreground">
          {formatNumber(metric.afterHoursPercent, 1)}%
        </p>
      </div>
      <div className={`flex items-center gap-1 mt-1 ${trendColor}`}>
        <TrendIndicator type={metric.trendType} />
        <p className="text-xs font-inter">
          {metric.percentagePointChange > 0 ? '+' : ''}{formatNumber(metric.percentagePointChange, 1)}pp vs last month
        </p>
      </div>
    </Card>
  );
}
