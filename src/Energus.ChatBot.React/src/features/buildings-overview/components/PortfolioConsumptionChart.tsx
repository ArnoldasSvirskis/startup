import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { YearSelector } from './YearSelector';
import { EnergyDataTypeToggle } from './EnergyDataTypeToggle';
import { EnergyDataType } from '@/types/energy-api';
import { LoadingSpinner } from '@/core/components/LoadingSpinner';
import { useIsMaximized } from '@/features/buildings-overview/context/MaximizedContext';
import { DegreeDaysType } from '../types';

interface BuildingOption {
  id: string;
  name: string;
}

interface PortfolioConsumptionChartProps {
  dataByYear: Record<string, Array<{ month: string; consumption: number; heatingDegreeDays: number; coolingDegreeDays: number }>>;
  selectedYears: string[];
  availableYears: string[];
  onYearsChange: (years: string[]) => void;
  isLoading?: boolean;
  energyDataType: EnergyDataType;
  onEnergyDataTypeChange: (type: EnergyDataType) => void;
  buildings: BuildingOption[];
  selectedBuilding: string | null;
  onBuildingChange: (buildingId: string | null) => void;
  degreeDaysType: DegreeDaysType;
  onDegreeDaysTypeChange: (type: DegreeDaysType) => void;
  showDataTypeToggle?: boolean;
  energyLabel?: string; // e.g., 'Electricity' or 'Heating Energy'
}

const CHART_COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

export function PortfolioConsumptionChart({ 
  dataByYear, 
  selectedYears, 
  availableYears, 
  onYearsChange, 
  isLoading, 
  energyDataType, 
  onEnergyDataTypeChange,
  buildings,
  selectedBuilding,
  onBuildingChange,
  degreeDaysType,
  onDegreeDaysTypeChange,
  showDataTypeToggle = true,
  energyLabel = 'Electricity'
}: PortfolioConsumptionChartProps) {
  const isMaximized = useIsMaximized();
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[300px] sm:h-[350px] md:h-[400px]">
        <LoadingSpinner text="Loading portfolio data..." />
      </div>
    );
  }

  // Combine all months from all years to create a unified dataset
  const allMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const chartData = allMonths.map(month => {
    const dataPoint: Record<string, string | number | null> = { month };
    selectedYears.forEach(year => {
      const yearData = dataByYear[year] || [];
      const monthData = yearData.find(d => d.month === month);
      // Use null instead of 0 for missing data so Recharts won't connect the line
      dataPoint[year] = monthData ? monthData.consumption : null;
      // Add degree days data
      const ddValue = degreeDaysType === 'heating' 
        ? (monthData?.heatingDegreeDays ?? null)
        : (monthData?.coolingDegreeDays ?? null);
      dataPoint[`${year}_dd`] = ddValue;
    });
    return dataPoint;
  }).filter(dataPoint => {
    // Only include months that have at least one year with actual data
    return selectedYears.some(year => {
      const yearData = dataByYear[year] || [];
      return yearData.some(d => d.month === dataPoint.month);
    });
  });

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4 mb-4 sm:mb-6">
        <div className="flex items-center gap-2 flex-wrap">
          <Select
            value={selectedBuilding || 'all'}
            onValueChange={(value) => onBuildingChange(value === 'all' ? null : value)}
          >
            <SelectTrigger className="w-48 bg-card z-50">
              <SelectValue placeholder="All Buildings" />
            </SelectTrigger>
            <SelectContent className="bg-card z-50">
              <SelectItem value="all">All Buildings</SelectItem>
              {buildings.map((building) => (
                <SelectItem key={building.id} value={building.id}>
                  {building.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <YearSelector
            selectedYears={selectedYears}
            onYearsChange={onYearsChange}
            availableYears={availableYears}
          />
          <Select
            value={degreeDaysType}
            onValueChange={(value: DegreeDaysType) => onDegreeDaysTypeChange(value)}
          >
            <SelectTrigger className="w-52 bg-card z-50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card z-50">
              <SelectItem value="heating">Heating Degree Days (HDD)</SelectItem>
              <SelectItem value="cooling">Cooling Degree Days (CDD)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {showDataTypeToggle && (
          <EnergyDataTypeToggle
            selectedType={energyDataType}
            onTypeChange={onEnergyDataTypeChange}
          />
        )}
      </div>

      <div className={isMaximized ? 'w-full h-[calc(100vh-220px)]' : 'w-full h-[300px] sm:h-[350px] md:h-[400px]'}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.8} />
            <XAxis 
              dataKey="month" 
              className="text-xs font-inter"
              tick={{ fill: 'hsl(var(--foreground))' }}
            />
            <YAxis 
              yAxisId="left"
              label={{ value: 'MWh', angle: -90, position: 'insideLeft', style: { fill: 'hsl(var(--foreground))' } }}
              className="text-xs font-inter"
              tick={{ fill: 'hsl(var(--foreground))' }}
              tickFormatter={(value) => value.toFixed(1)}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              label={{ value: 'Degree Days', angle: 90, position: 'insideRight', style: { fill: 'hsl(var(--foreground))' } }}
              className="text-xs font-inter"
              tick={{ fill: 'hsl(var(--foreground))' }}
              tickFormatter={(value) => Math.round(value).toString()}
            />
            <RechartsTooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--card))',
                border: '1.5px solid hsl(var(--border))',
                borderRadius: '6px',
                color: 'hsl(var(--foreground))'
              }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
              formatter={(value: number, name: string) => {
                if (name.endsWith('_dd')) {
                  return [Math.round(value).toString(), degreeDaysType === 'heating' ? 'HDD' : 'CDD'];
                }
                // Show 2 decimal places for MWh values
                return [value.toFixed(2), name];
              }}
            />
            <Legend 
              wrapperStyle={{ color: 'hsl(var(--foreground))' }}
              formatter={(value: string) => {
                if (value.endsWith('_dd')) {
                  return degreeDaysType === 'heating' ? 'Heating DD' : 'Cooling DD';
                }
                return value;
              }}
            />
            {selectedYears.map((year, index) => (
              <Line 
                key={year}
                yAxisId="left"
                type="monotone"
                dataKey={year} 
                stroke={CHART_COLORS[index % CHART_COLORS.length]}
                strokeWidth={2}
                name={`${year} ${energyLabel}, MWh`}
                dot={{ fill: CHART_COLORS[index % CHART_COLORS.length], r: 4 }}
                activeDot={{ r: 6 }}
                connectNulls={false}
              />
            ))}
            {selectedYears.map((year, index) => {
              // For heating: use contrasting warm colors
              // For cooling: use contrasting cool colors
              const heatingColors = [
                'hsl(0, 85%, 55%)',   // Red
                'hsl(25, 90%, 50%)',  // Orange
                'hsl(340, 80%, 50%)', // Pink-red
                'hsl(15, 85%, 45%)',  // Dark orange
                'hsl(35, 90%, 45%)',  // Amber
              ];
              
              const coolingColors = [
                'hsl(210, 90%, 55%)', // Blue
                'hsl(190, 85%, 50%)', // Cyan
                'hsl(240, 80%, 60%)', // Purple-blue
                'hsl(200, 90%, 45%)', // Dark blue
                'hsl(180, 85%, 45%)', // Teal
              ];
              
              const colors = degreeDaysType === 'heating' ? heatingColors : coolingColors;
              const color = colors[index % colors.length];
              const ddLabel = degreeDaysType === 'heating' ? 'HDD' : 'CDD';
              
              return (
                <Bar
                  key={`${year}_dd`}
                  yAxisId="right"
                  dataKey={`${year}_dd`}
                  fill={color}
                  fillOpacity={0.4}
                  name={`${year} ${ddLabel}`}
                />
              );
            })}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
