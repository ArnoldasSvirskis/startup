import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';
import { Eye, EyeOff, X, Maximize2 } from 'lucide-react';
import { SeriesInfo } from '../utils/transformTimeSeriesData';

interface BuildingInvestigatorChartProps {
  data: any[];
  seriesInfo: SeriesInfo[];
  onRemoveSeries?: (seriesKey: string, functionalTypeCode: string) => void;
}

const CHART_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

export function BuildingInvestigatorChart({
  data,
  seriesInfo,
  onRemoveSeries,
}: BuildingInvestigatorChartProps) {
  const [hiddenSeries, setHiddenSeries] = useState<Set<string>>(new Set());
  const [isMaximized, setIsMaximized] = useState(false);

  // Dynamic axis assignment based on selection order
  const uniqueUnits = [...new Set(seriesInfo.map(s => s.unit))];
  const primaryUnit = uniqueUnits[0];
  const secondaryUnit = uniqueUnits.length > 1 ? uniqueUnits[1] : null;
  const hasRightAxis = secondaryUnit !== null;

  const getYAxisId = (unit: string): 'left' | 'right' => {
    if (!secondaryUnit) return 'left'; // Single unit type = all left
    return unit === primaryUnit ? 'left' : 'right';
  };

  if (data.length === 0 || seriesInfo.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center h-[400px] text-muted-foreground">
          Select at least one building and domain to view data
        </div>
      </Card>
    );
  }

  const toggleSeriesVisibility = (key: string) => {
    setHiddenSeries((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const showAllSeries = () => {
    setHiddenSeries(new Set());
  };

  const hideAllSeries = () => {
    setHiddenSeries(new Set(seriesInfo.map(s => s.key)));
  };

  // Detect if data has hourly granularity (time span <= 48 hours)
  const isHourlyData = (() => {
    if (data.length < 2) return false;
    const firstDate = new Date(data[0].date);
    const lastDate = new Date(data[data.length - 1].date);
    const hoursDiff = (lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60);
    return hoursDiff <= 48;
  })();

  const renderChart = (containerHeight: number) => (
    <div className="flex gap-0">
      {/* Chart */}
      <div className="flex-1">
        <ResponsiveContainer width="100%" height={containerHeight}>
          <LineChart data={data} margin={{ top: 5, right: hasRightAxis ? 60 : 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.7} />
            <XAxis
              dataKey="date"
              tickFormatter={(value) => {
                const date = new Date(value);
                return isHourlyData ? format(date, 'HH:mm') : format(date, 'MMM dd');
              }}
              tick={{ fontSize: 12 }}
              minTickGap={isHourlyData ? 30 : 50}
              interval="preserveStartEnd"
            />
            <YAxis
              yAxisId="left"
              orientation="left"
              label={{
                value: primaryUnit || '',
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: 13, fill: 'hsl(var(--foreground))', fontWeight: 500 },
              }}
              tick={{ fontSize: 12 }}
            />
            {hasRightAxis && (
              <YAxis
                yAxisId="right"
                orientation="right"
                label={{
                  value: secondaryUnit || '',
                  angle: 90,
                  position: 'insideRight',
                  style: { fontSize: 13, fill: 'hsl(var(--foreground))', fontWeight: 500 },
                }}
                tick={{ fontSize: 12 }}
              />
            )}
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || payload.length === 0) return null;

                // Group series by building
                const buildingGroups = payload.reduce((acc, entry) => {
                  const info = seriesInfo.find((s) => s.key === entry.name);
                  if (!info) return acc;
                  
                  if (!acc[info.buildingName]) {
                    acc[info.buildingName] = [];
                  }
                  acc[info.buildingName].push({
                    color: entry.color,
                    metric: info.metricLabel,
                    value: entry.value,
                    unit: info.unit,
                  });
                  return acc;
                }, {} as Record<string, Array<{ color: string; metric: string; value: any; unit: string }>>);

                const buildings = Object.keys(buildingGroups);

                return (
                  <div className="bg-popover border border-border rounded-lg shadow-lg p-3">
                    <div className="text-sm font-medium text-foreground mb-2 pb-2 border-b border-border">
                      {format(new Date(label), isHourlyData ? 'MMM dd, yyyy HH:mm' : 'MMM dd, yyyy')}
                    </div>
                    <div className={`flex ${buildings.length > 1 ? 'gap-6' : 'flex-col gap-1'}`}>
                      {buildings.map((building) => (
                        <div key={building}>
                          <div className="text-xs font-medium text-muted-foreground mb-1.5">
                            {building}
                          </div>
                          <div className="space-y-1">
                            {buildingGroups[building].map((item, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-xs">
                                <div
                                  className="w-2 h-2 rounded-full flex-shrink-0"
                                  style={{ backgroundColor: item.color }}
                                />
                                <span className="text-foreground min-w-[80px]">{item.metric}:</span>
                                <span className="font-mono font-medium text-foreground tabular-nums">
                                  {typeof item.value === 'number' ? item.value.toFixed(2) : item.value} {item.unit}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }}
            />
            {seriesInfo.map((info, index) => {
              if (hiddenSeries.has(info.key)) return null;
              
              return (
                <Line
                  key={info.key}
                  type="monotone"
                  dataKey={info.key}
                  stroke={CHART_COLORS[index % CHART_COLORS.length]}
                  strokeWidth={1.5}
                  dot={false}
                  yAxisId={getYAxisId(info.unit)}
                  name={info.key}
                  connectNulls={false}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Right Side Legend */}
      <div className="w-80 flex-shrink-0">
        <div className="border-[1.5px] rounded-lg bg-muted/20 p-4 shadow-md">
          {/* Header with bulk actions */}
          <div className="flex items-center justify-between mb-4 pb-3 border-b">
            <span className="text-sm font-semibold text-foreground">Active Series</span>
            <div className="flex gap-1">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={showAllSeries}
                className="h-7 px-2 text-xs"
              >
                Show All
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={hideAllSeries}
                className="h-7 px-2 text-xs"
              >
                Hide All
              </Button>
            </div>
          </div>
          
          {/* Series items */}
          <div className="space-y-2">
            {seriesInfo.map((info, index) => {
              const isHidden = hiddenSeries.has(info.key);
              const color = CHART_COLORS[index % CHART_COLORS.length];
              const axisId = getYAxisId(info.unit);
              
              return (
                <div
                  key={info.key}
                  className="flex items-center gap-2 p-2 rounded-md hover:bg-muted/50 transition-colors group"
                >
                  {/* Color indicator */}
                  <div
                    className="w-4 h-4 rounded-full flex-shrink-0"
                    style={{
                      backgroundColor: isHidden ? 'hsl(var(--muted))' : color,
                      opacity: isHidden ? 0.3 : 1,
                    }}
                  />
                  
                  {/* Series info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className={`text-sm font-medium truncate ${isHidden ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                        {info.metricLabel}
                      </span>
                      <Badge 
                        variant="outline" 
                        className="text-[10px] px-1 py-0 h-4 font-mono"
                      >
                        {axisId === 'left' ? 'L' : 'R'}
                      </Badge>
                      <span className={`text-xs ${isHidden ? 'text-muted-foreground/50' : 'text-muted-foreground'}`}>
                        ({info.unit})
                      </span>
                    </div>
                    <div className={`text-xs truncate ${isHidden ? 'text-muted-foreground/50' : 'text-muted-foreground'}`}>
                      {info.buildingName}
                    </div>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSeriesVisibility(info.key);
                      }}
                    >
                      {isHidden ? (
                        <EyeOff size={14} className="text-muted-foreground/50" />
                      ) : (
                        <Eye size={14} className="text-muted-foreground" />
                      )}
                    </Button>
                    {onRemoveSeries && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveSeries(info.key, info.functionalTypeCode);
                        }}
                      >
                        <X size={14} />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Time Series Comparison</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsMaximized(true)}
            className="h-8 w-8 p-0"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
        {renderChart(500)}
      </Card>

      <Dialog open={isMaximized} onOpenChange={setIsMaximized}>
        <DialogContent className="fixed inset-0 w-screen h-screen max-w-none max-h-none translate-x-0 translate-y-0 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Time Series Comparison</h3>
          </div>
          <div className="flex-1 min-h-0">
            {renderChart(window.innerHeight - 180)}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
