import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/core/components/LoadingSpinner';
import { formatNumber } from '@/core/utils/formatters';
import { useTopBuildingsPerM2 } from '../hooks/useTopBuildingsPerM2';
import { getCurrentMonthForDisplay } from '../utils/dashboardCalculations';

interface TopBuildingsPerM2WidgetProps {
  customerId: number;
}

export function TopBuildingsPerM2Widget({ customerId }: TopBuildingsPerM2WidgetProps) {
  const { topBuildings, isLoading } = useTopBuildingsPerM2({ customerId });
  const currentMonthName = getCurrentMonthForDisplay();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Top 5 Buildings - Consumption per m² ({currentMonthName})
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
            Top 5 Buildings - Consumption per m² ({currentMonthName})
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
          Top 5 Buildings - Consumption per m² ({currentMonthName})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {topBuildings.map((building, index) => (
            <div key={index} className="flex items-center justify-between pb-3 border-b last:border-b-0">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{building.buildingName}</p>
                <p className="text-xs text-muted-foreground">
                  {formatNumber(building.consumption)} kWh
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-primary">{building.kwhPerM2.toFixed(2)} kWh/m²</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
