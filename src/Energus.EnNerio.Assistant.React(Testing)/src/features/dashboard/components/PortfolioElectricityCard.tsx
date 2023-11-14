import { Card } from '@/components/ui/card';
import { LoadingSpinner } from '@/core/components/LoadingSpinner';
import { TrendIndicator } from '@/core/components/TrendIndicator';
import { formatNumber, formatPercentage } from '@/core/utils/formatters';
import { usePortfolioElectricity } from '../hooks/usePortfolioElectricity';
import { getCurrentMonthForDisplay } from '../utils/dashboardCalculations';

interface PortfolioElectricityCardProps {
  customerId: number;
}

export function PortfolioElectricityCard({ customerId }: PortfolioElectricityCardProps) {
  const { metric, isLoading } = usePortfolioElectricity({ customerId });

  if (isLoading) {
    return (
      <Card className="p-6 flex items-center justify-center">
        <LoadingSpinner />
      </Card>
    );
  }

  const trendColor = metric.trendType === 'down' 
    ? 'text-emerald-600' 
    : metric.trendType === 'up' 
    ? 'text-rose-600' 
    : 'text-muted-foreground';

  return (
    <Card className="p-6">
      <h3 className="text-sm font-inter font-medium text-muted-foreground">
        Portfolio Electricity ({getCurrentMonthForDisplay()})
      </h3>
      <div className="flex items-baseline gap-2 mt-2">
        <p className="text-2xl font-inter font-bold text-foreground">
          {formatNumber(metric.currentMonthMWh, 1)} MWh
        </p>
      </div>
      <div className={`flex items-center gap-1 mt-1 ${trendColor}`}>
        <TrendIndicator type={metric.trendType} />
        <p className="text-xs font-inter">
          {formatPercentage(metric.percentageChange)} vs last year
        </p>
      </div>
    </Card>
  );
}
