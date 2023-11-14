import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/core/components/LoadingSpinner';
import { formatNumber, formatPercentage } from '@/core/utils/formatters';
import { useTopBuildingsYoY } from '../hooks/useTopBuildingsYoY';
import { cn } from '@/lib/utils';
import { getCurrentMonthForDisplay, getCurrentYear } from '../utils/dashboardCalculations';

interface TopBuildingsYoYWidgetProps {
  customerId: number;
}

export function TopBuildingsYoYWidget({ customerId }: TopBuildingsYoYWidgetProps) {
  const { topBuildings, isLoading } = useTopBuildingsYoY({ customerId });
  const currentMonthName = getCurrentMonthForDisplay();
  const currentYear = getCurrentYear();
  const previousYear = currentYear - 1;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Top 5 Buildings - YoY Change ({currentMonthName})
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center py-8">
          <LoadingSpinner size="md" />
        </CardContent>
      </Card>
    );
  }

  if (topBuildings.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Top 5 Buildings - YoY Change ({currentMonthName})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">
          Top 5 Buildings - YoY Change ({currentMonthName})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {topBuildings.map((building, index) => {
            const isIncrease = building.percentageChange > 0;
            const isDecrease = building.percentageChange < 0;
            
            return (
              <div key={index} className="flex items-center justify-between pb-3 border-b last:border-b-0">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{building.buildingName}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatNumber(building.previousYearValue)} kWh ({previousYear}) → {formatNumber(building.currentYearValue)} kWh ({currentYear})
                  </p>
                </div>
                <div className={cn(
                  "text-right font-semibold",
                  isDecrease && "text-green-600",
                  isIncrease && "text-red-600",
                  !isIncrease && !isDecrease && "text-foreground"
                )}>
                  {formatPercentage(building.percentageChange)}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
