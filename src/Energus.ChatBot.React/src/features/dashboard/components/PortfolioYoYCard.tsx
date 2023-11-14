import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendIndicator } from '@/core/components/TrendIndicator';
import { LoadingSpinner } from '@/core/components/LoadingSpinner';
import { formatPercentage } from '@/core/utils/formatters';
import { usePortfolioYoYMetric } from '../hooks/usePortfolioYoYMetric';
import { getCurrentMonthForDisplay } from '../utils/dashboardCalculations';
import { cn } from '@/lib/utils';

interface PortfolioYoYCardProps {
  customerId: number;
}

export function PortfolioYoYCard({ customerId }: PortfolioYoYCardProps) {
  const { metric, isLoading } = usePortfolioYoYMetric({ customerId });
  const currentMonthName = getCurrentMonthForDisplay();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Portfolio YoY Change ({currentMonthName})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center py-6">
          <LoadingSpinner size="sm" />
        </CardContent>
      </Card>
    );
  }

  if (!metric) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Portfolio YoY Change ({currentMonthName})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-foreground">--</p>
        </CardContent>
      </Card>
    );
  }

  const isIncrease = metric.percentageChange > 0;
  const isDecrease = metric.percentageChange < 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Portfolio YoY Change ({currentMonthName})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center gap-2">
          <p className={cn(
            "text-2xl font-bold",
            isDecrease && "text-green-600",
            isIncrease && "text-red-600",
            !isIncrease && !isDecrease && "text-foreground"
          )}>
            {formatPercentage(metric.percentageChange)}
          </p>
          <TrendIndicator 
            type={metric.trendType}
            className={cn(
              isDecrease && "text-green-600",
              isIncrease && "text-red-600",
              !isIncrease && !isDecrease && "text-muted-foreground"
            )}
          />
        </div>
        <p className="text-xs text-muted-foreground">vs. same month last year</p>
      </CardContent>
    </Card>
  );
}
