import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar, CalendarDays } from 'lucide-react';
import { SortIcon } from '@/core/components/SortIcon';
import { formatNumber, formatPercentage } from '@/core/utils/formatters';
import { getDeltaCellStyle } from '../utils/heatmap';
import { DeltaData, MonthInfo } from '../types';
import type { SortDirection } from '@/core/types/common';
import { useState, useMemo } from 'react';
import { EnergyDataType } from '@/types/energy-api';
import { EnergyDataTypeToggle } from './EnergyDataTypeToggle';
import { useIsMaximized } from '@/features/buildings-overview/context/MaximizedContext';

interface YoYComparisonTableProps {
  sortedBuildings: string[];
  availableMonths: MonthInfo[];
  availableYears: string[];
  selectedYear: string;
  yearOverYearDeltas: DeltaData;
  yearOverYearKwhDeltas: DeltaData;
  isDeltaPercentage: boolean;
  onYearChange: (year: string) => void;
  onToggleDeltaType: () => void;
  onSort: (key: string) => void;
  getSortDirection: (key: string) => SortDirection | null;
  allYearsDeltas?: Record<string, { yearOverYearDeltas: DeltaData; yearOverYearKwhDeltas: DeltaData }>;
  energyDataType: EnergyDataType;
  onEnergyDataTypeChange: (type: EnergyDataType) => void;
  heatmapViewType: 'consumption' | 'yoy';
  onHeatmapViewTypeChange: (type: 'consumption' | 'yoy') => void;
  showDataTypeToggle?: boolean;
}

export function YoYComparisonTable({
  sortedBuildings,
  availableMonths,
  availableYears,
  selectedYear,
  yearOverYearDeltas,
  yearOverYearKwhDeltas,
  isDeltaPercentage,
  onYearChange,
  onToggleDeltaType,
  onSort,
  getSortDirection,
  allYearsDeltas,
  energyDataType,
  onEnergyDataTypeChange,
  heatmapViewType,
  onHeatmapViewTypeChange,
  showDataTypeToggle = true
}: YoYComparisonTableProps) {
  const currentYearNum = parseInt(selectedYear);
  const previousYear = currentYearNum - 1;
  const [filterAnomalies, setFilterAnomalies] = useState(false);
  const [checkpointMonth, setCheckpointMonth] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'monthly' | 'yearly'>('monthly');
  const isMaximized = useIsMaximized();

  const isAnomaly = (percentDelta: number | undefined) => {
    return percentDelta !== undefined && Math.abs(percentDelta) >= 50;
  };

  const shouldIncludeMonth = (monthIndex: number): boolean => {
    if (checkpointMonth === null) return true;
    return monthIndex >= checkpointMonth;
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Aggregate yearly YoY deltas
  const yearlyYoYData = useMemo(() => {
    if (!allYearsDeltas || viewMode === 'monthly') {
      return { percentDeltas: {}, kwhDeltas: {} };
    }

    const percentYearly: Record<string, Record<string, number>> = {};
    const kwhYearly: Record<string, Record<string, number>> = {};

    availableYears.forEach(year => {
      const yearData = allYearsDeltas[year];
      if (!yearData) return;

      Object.keys(yearData.yearOverYearDeltas).forEach(building => {
        if (!percentYearly[building]) {
          percentYearly[building] = {};
          kwhYearly[building] = {};
        }

        // Sum all monthly YoY deltas for this year
        const percentValues = Object.values(yearData.yearOverYearDeltas[building] || {});
        const kwhValues = Object.values(yearData.yearOverYearKwhDeltas[building] || {});
        
        const percentTotal = percentValues.reduce((sum, val) => sum + (val || 0), 0);
        const kwhTotal = kwhValues.reduce((sum, val) => sum + (val || 0), 0);
        
        percentYearly[building][year] = percentTotal;
        kwhYearly[building][year] = kwhTotal;
      });
    });

    return { percentDeltas: percentYearly, kwhDeltas: kwhYearly };
  }, [allYearsDeltas, availableYears, viewMode]);

  // Get yearly cell style for YoY deltas (similar to heatmap)
  const getYearlyYoYCellStyle = (percentDelta: number | undefined) => {
    if (percentDelta === undefined || percentDelta === 0) return "bg-muted/10";
    
    const absChange = Math.abs(percentDelta);
    
    // Color based on increase (red) or decrease (green)
    let baseColor = "";
    if (percentDelta > 0) {
      // Increase - use red/pink tones
      if (absChange < 5) baseColor = "bg-heatmap-high";
      else if (absChange < 10) baseColor = "bg-heatmap-medium-high";
      else baseColor = "bg-heatmap-medium-high";
    } else {
      // Decrease - use green tones
      if (absChange < 5) baseColor = "bg-heatmap-low";
      else if (absChange < 10) baseColor = "bg-heatmap-low-medium";
      else baseColor = "bg-heatmap-medium";
    }
    
    const alertBorder = absChange > 10 ? "border-[1.5px] border-heatmap-alert-border" : "";
    
    return `${baseColor} ${alertBorder}`;
  };

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4 mb-4 sm:mb-6 flex-wrap">
        <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
          <Select value={heatmapViewType} onValueChange={(value) => onHeatmapViewTypeChange(value as 'consumption' | 'yoy')}>
            <SelectTrigger className="w-[240px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="consumption">Electricity Consumption</SelectItem>
              <SelectItem value="yoy">YoY Monthly Difference</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2">
            <span className="text-sm font-inter text-muted-foreground">Year:</span>
            <Select value={selectedYear} onValueChange={onYearChange}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableYears.map(year => (
                  <SelectItem key={year} value={year}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-inter text-muted-foreground">View:</span>
            <div className="flex gap-1 border-[1.5px] rounded-md p-1 bg-muted/20">
              <Button
                variant={viewMode === 'monthly' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('monthly')}
                className="h-8 px-3"
              >
                <CalendarDays className="h-4 w-4 mr-1" />
                Monthly
              </Button>
              <Button
                variant={viewMode === 'yearly' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('yearly')}
                className="h-8 px-3"
              >
                <Calendar className="h-4 w-4 mr-1" />
                Yearly
              </Button>
            </div>
          </div>
          {viewMode === 'monthly' && (
            <>
              <div className="flex items-center gap-2">
                <Checkbox 
                  id="filter-anomalies"
                  checked={filterAnomalies}
                  onCheckedChange={(checked) => setFilterAnomalies(checked as boolean)}
                />
                <label 
                  htmlFor="filter-anomalies"
                  className="text-sm font-inter text-muted-foreground cursor-pointer"
                >
                  Filter anomalies (≥50%)
                </label>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-inter text-muted-foreground">Calculate totals from:</span>
                <Select 
                  value={checkpointMonth === null ? "all" : checkpointMonth.toString()} 
                  onValueChange={(value) => setCheckpointMonth(value === "all" ? null : parseInt(value))}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All months</SelectItem>
                    {monthNames.map((name, index) => (
                      <SelectItem key={index} value={index.toString()}>{name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleDeltaType}
          >
            Show in {isDeltaPercentage ? 'kWh' : '%'}
          </Button>
        </div>
        {showDataTypeToggle && (
          <EnergyDataTypeToggle
            selectedType={energyDataType}
            onTypeChange={onEnergyDataTypeChange}
          />
        )}
      </div>

      {viewMode === 'monthly' && (
        <div className="text-sm font-inter text-muted-foreground mb-4">
          Comparing {selectedYear} vs {previousYear} for each month
          {checkpointMonth !== null && (
            <span className="ml-2 text-xs text-primary">
              (Calculating totals from {monthNames[checkpointMonth]} onwards - {availableMonths.filter(m => m.index >= checkpointMonth).length} months)
            </span>
          )}
        </div>
      )}

      <div className="mt-6 mb-6 flex flex-wrap items-center gap-6 text-xs font-inter text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-heatmap-medium text-foreground rounded border-[1.5px]"></div>
          <span>Large decrease (&lt;-10%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-heatmap-low-medium text-foreground rounded border-[1.5px]"></div>
          <span>Decrease (0% to -10%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-heatmap-high text-foreground rounded border-[1.5px]"></div>
          <span>Increase (0% to 10%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-heatmap-medium-high text-foreground border-[1.5px] border-heatmap-alert-border rounded"></div>
          <span>&gt;10% increase</span>
        </div>
      </div>

      <div className="w-full">
        <div className={viewMode === 'yearly' ? 'inline-block' : 'w-full min-w-max'}>
          <Table containerClassName={`border-[1.5px] border-border rounded-lg ${viewMode === 'yearly' ? 'inline-block w-auto' : 'w-full'} ${isMaximized ? 'max-h-[calc(100vh-220px)]' : 'max-h-[620px]'}`} className={viewMode === 'yearly' ? 'w-auto' : 'w-full min-w-max'}>
            <TableHeader className="sticky top-0 z-10 bg-background">
              <TableRow className="border-b-[1.5px] hover:bg-transparent">
                <TableHead 
                  className={`sticky top-0 z-20 bg-background font-poppins font-medium py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200 ${viewMode === 'yearly' ? 'w-[220px]' : 'min-w-[140px] sm:min-w-[180px]'}`}
                  onClick={() => onSort('building')}
                >
                  <div className="flex items-center gap-2">
                    Building
                    <SortIcon direction={getSortDirection('building')} />
                  </div>
                </TableHead>
                {viewMode === 'monthly' && availableMonths.map((month) => (
                  <TableHead 
                    key={month.name} 
                    className="sticky top-0 z-20 bg-background text-center font-poppins font-medium min-w-[90px] sm:min-w-[110px] py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200"
                    onClick={() => onSort(month.index.toString())}
                  >
                    <div className="flex items-center justify-center gap-1">
                      {month.name}
                      <SortIcon direction={getSortDirection(month.index.toString())} />
                    </div>
                  </TableHead>
                ))}
                {viewMode === 'yearly' && [...availableYears].sort().map((year) => (
                  <TableHead 
                    key={year} 
                    className="sticky top-0 z-20 bg-background text-center font-poppins font-medium w-[150px] py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200"
                    onClick={() => onSort(year)}
                  >
                    <div className="flex items-center justify-center gap-1">
                      {year}
                      <SortIcon direction={getSortDirection(year)} />
                    </div>
                  </TableHead>
                ))}
                <TableHead 
                  className={`sticky top-0 z-20 bg-background text-center font-poppins font-semibold py-4 ${viewMode === 'yearly' ? 'w-[110px]' : 'min-w-[90px]'}`}
                >
                  Total
                </TableHead>
                <TableHead 
                  className={`sticky top-0 z-20 bg-background text-center font-poppins font-semibold py-4 ${viewMode === 'yearly' ? 'w-[110px]' : 'min-w-[90px]'}`}
                >
                  Min
                </TableHead>
                <TableHead 
                  className={`sticky top-0 z-20 bg-background text-center font-poppins font-semibold py-4 ${viewMode === 'yearly' ? 'w-[110px]' : 'min-w-[90px]'}`}
                >
                  Max
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedBuildings.map(building => {
                const deltas = isDeltaPercentage 
                  ? (viewMode === 'monthly' ? yearOverYearDeltas[building] : yearlyYoYData.percentDeltas[building])
                  : (viewMode === 'monthly' ? yearOverYearKwhDeltas[building] : yearlyYoYData.kwhDeltas[building]);
                
                return (
                  <TableRow key={building} className="border-b-[1.5px] hover:bg-primary/5 transition-colors duration-200">
                    <TableCell className="font-inter text-foreground py-3 px-4 whitespace-nowrap">
                      {building}
                    </TableCell>
                    {viewMode === 'monthly' && availableMonths.map((month) => {
                      const deltaValue = deltas?.[month.index];
                      const percentDelta = yearOverYearDeltas[building]?.[month.index];
                      const kwhDelta = yearOverYearKwhDeltas[building]?.[month.index];
                      const hasAnomaly = isAnomaly(percentDelta);
                      
                      return (
                        <TableCell 
                          key={month.name} 
                          className={`text-center py-3 px-2 transition-all duration-200 ${getDeltaCellStyle(percentDelta)}`}
                        >
                          {deltaValue !== undefined ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center justify-center cursor-help gap-1">
                                  <span className="font-inter text-sm">
                                    {isDeltaPercentage 
                                      ? formatPercentage(deltaValue, 1)
                                      : formatNumber(deltaValue, 0)
                                    }
                                  </span>
                                  {hasAnomaly && (
                                    <span className="text-orange-600 font-bold">!</span>
                                  )}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="text-sm">
                                  <div className="font-semibold">
                                    {selectedYear} vs {previousYear}
                                  </div>
                                  {percentDelta !== undefined && (
                                    <div className="text-muted-foreground">
                                      Change: {formatPercentage(percentDelta, 1)}
                                    </div>
                                  )}
                                  {kwhDelta !== undefined && (
                                    <div className="text-muted-foreground">
                                      Difference: {formatNumber(kwhDelta, 0)} kWh
                                    </div>
                                  )}
                                  {hasAnomaly && (
                                    <div className="text-orange-600 font-semibold mt-1">
                                      ⚠ Anomaly detected (≥50% change)
                                    </div>
                                  )}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <span className="font-inter text-sm text-muted-foreground">-</span>
                          )}
                        </TableCell>
                      );
                    })}
                    {viewMode === 'yearly' && [...availableYears].sort().map((year) => {
                      const deltaValue = deltas?.[year];
                      const percentDeltaForYear = isDeltaPercentage ? deltaValue : yearlyYoYData.percentDeltas[building]?.[year];
                      
                      return (
                        <TableCell 
                          key={year} 
                          className={`text-center py-3 px-2 transition-all duration-200 ${getYearlyYoYCellStyle(percentDeltaForYear)}`}
                        >
                          {deltaValue !== undefined && deltaValue !== 0 ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center justify-center cursor-help">
                                  <span className="font-inter text-sm">
                                    {isDeltaPercentage 
                                      ? formatPercentage(deltaValue, 1)
                                      : formatNumber(deltaValue, 0)
                                    }
                                  </span>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="text-sm">
                                  <div className="font-semibold">
                                    YoY Change for {year}
                                  </div>
                                  <div className="text-muted-foreground">
                                    Total: {isDeltaPercentage 
                                      ? formatPercentage(deltaValue, 1)
                                      : `${formatNumber(deltaValue, 0)} kWh`
                                    }
                                  </div>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <span className="font-inter text-sm">
                              {isDeltaPercentage 
                                ? formatPercentage(deltaValue || 0, 1)
                                : formatNumber(deltaValue || 0, 0)
                              }
                            </span>
                          )}
                        </TableCell>
                      );
                    })}
                    <TableCell className="text-center font-inter font-semibold py-3 bg-muted/20">
                      {(() => {
                        if (viewMode === 'yearly') {
                          const total = [...availableYears].sort().reduce((sum, year) => {
                            return sum + (deltas?.[year] || 0);
                          }, 0);
                          return total !== 0 ? (
                            <span className={total > 0 ? 'text-red-600' : 'text-green-600'}>
                              {isDeltaPercentage 
                                ? `${total > 0 ? '+' : ''}${total.toFixed(1)}%`
                                : `${total > 0 ? '+' : ''}${formatNumber(total, 0)}`
                              }
                            </span>
                          ) : (
                            isDeltaPercentage 
                              ? formatPercentage(total, 1)
                              : formatNumber(total, 0)
                          );
                        }
                        
                        const total = availableMonths.reduce((sum, month) => {
                          const value = deltas?.[month.index];
                          const percentDelta = yearOverYearDeltas[building]?.[month.index];
                          if (value !== undefined && shouldIncludeMonth(month.index) && (!filterAnomalies || !isAnomaly(percentDelta))) {
                            return sum + value;
                          }
                          return sum;
                        }, 0);
                        return total !== 0 ? (
                          <span className={total > 0 ? 'text-red-600' : 'text-green-600'}>
                            {isDeltaPercentage 
                              ? `${total > 0 ? '+' : ''}${total.toFixed(1)}%`
                              : `${total > 0 ? '+' : ''}${formatNumber(total, 0)}`
                            }
                          </span>
                        ) : (
                          isDeltaPercentage 
                            ? formatPercentage(total, 1)
                            : formatNumber(total, 0)
                        );
                      })()}
                    </TableCell>
                    <TableCell className="text-center font-inter font-semibold py-3 bg-muted/20">
                      {(() => {
                        if (viewMode === 'yearly') {
                          const values = [...availableYears].sort().map(year => deltas?.[year]).filter(v => v !== undefined) as number[];
                          const minValue = values.length > 0 ? Math.min(...values) : 0;
                          return minValue !== 0 ? (
                            <span className={minValue > 0 ? 'text-red-600' : 'text-green-600'}>
                              {isDeltaPercentage 
                                ? `${minValue > 0 ? '+' : ''}${minValue.toFixed(1)}%`
                                : `${minValue > 0 ? '+' : ''}${formatNumber(minValue, 0)}`
                              }
                            </span>
                          ) : (
                            isDeltaPercentage 
                              ? formatPercentage(minValue, 1)
                              : formatNumber(minValue, 0)
                          );
                        }
                        
                        const values = availableMonths
                          .filter(month => shouldIncludeMonth(month.index))
                          .map(month => {
                            const value = deltas?.[month.index];
                            const percentDelta = yearOverYearDeltas[building]?.[month.index];
                            if (value !== undefined && (!filterAnomalies || !isAnomaly(percentDelta))) {
                              return value;
                            }
                            return undefined;
                          })
                          .filter(v => v !== undefined) as number[];
                        const minValue = values.length > 0 ? Math.min(...values) : 0;
                        return minValue !== 0 ? (
                          <span className={minValue > 0 ? 'text-red-600' : 'text-green-600'}>
                            {isDeltaPercentage 
                              ? `${minValue > 0 ? '+' : ''}${minValue.toFixed(1)}%`
                              : `${minValue > 0 ? '+' : ''}${formatNumber(minValue, 0)}`
                            }
                          </span>
                        ) : (
                          isDeltaPercentage 
                            ? formatPercentage(minValue, 1)
                            : formatNumber(minValue, 0)
                        );
                      })()}
                    </TableCell>
                    <TableCell className="text-center font-inter font-semibold py-3 bg-muted/20">
                      {(() => {
                        if (viewMode === 'yearly') {
                          const values = [...availableYears].sort().map(year => deltas?.[year]).filter(v => v !== undefined) as number[];
                          const maxValue = values.length > 0 ? Math.max(...values) : 0;
                          return maxValue !== 0 ? (
                            <span className={maxValue > 0 ? 'text-red-600' : 'text-green-600'}>
                              {isDeltaPercentage 
                                ? `${maxValue > 0 ? '+' : ''}${maxValue.toFixed(1)}%`
                                : `${maxValue > 0 ? '+' : ''}${formatNumber(maxValue, 0)}`
                              }
                            </span>
                          ) : (
                            isDeltaPercentage 
                              ? formatPercentage(maxValue, 1)
                              : formatNumber(maxValue, 0)
                          );
                        }
                        
                        const values = availableMonths
                          .filter(month => shouldIncludeMonth(month.index))
                          .map(month => {
                            const value = deltas?.[month.index];
                            const percentDelta = yearOverYearDeltas[building]?.[month.index];
                            if (value !== undefined && (!filterAnomalies || !isAnomaly(percentDelta))) {
                              return value;
                            }
                            return undefined;
                          })
                          .filter(v => v !== undefined) as number[];
                        const maxValue = values.length > 0 ? Math.max(...values) : 0;
                        return maxValue !== 0 ? (
                          <span className={maxValue > 0 ? 'text-red-600' : 'text-green-600'}>
                            {isDeltaPercentage 
                              ? `${maxValue > 0 ? '+' : ''}${maxValue.toFixed(1)}%`
                              : `${maxValue > 0 ? '+' : ''}${formatNumber(maxValue, 0)}`
                            }
                          </span>
                        ) : (
                          isDeltaPercentage 
                            ? formatPercentage(maxValue, 1)
                            : formatNumber(maxValue, 0)
                        );
                      })()}
                    </TableCell>
                  </TableRow>
                );
              })}

              {/* Total Row */}
              <TableRow className="border-t-[1.5px] border-border bg-muted/30 font-semibold">
                <TableCell className="font-inter font-semibold text-foreground py-3 px-4">
                  Total
                </TableCell>
                {viewMode === 'monthly' && availableMonths.map((month) => {
                  const monthTotal = sortedBuildings.reduce((sum, building) => {
                    const value = isDeltaPercentage 
                      ? yearOverYearDeltas[building]?.[month.index]
                      : yearOverYearKwhDeltas[building]?.[month.index];
                    const percentDelta = yearOverYearDeltas[building]?.[month.index];
                    if (value !== undefined && (!filterAnomalies || !isAnomaly(percentDelta))) {
                      return sum + value;
                    }
                    return sum;
                  }, 0);
                  
                  return (
                    <TableCell 
                      key={month.name} 
                      className="text-center py-3 px-2"
                    >
                      {monthTotal !== undefined && monthTotal !== 0 ? (
                        <span className={`font-inter text-sm font-semibold ${monthTotal > 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {isDeltaPercentage 
                            ? `${monthTotal > 0 ? '+' : ''}${monthTotal.toFixed(1)}%`
                            : `${monthTotal > 0 ? '+' : ''}${formatNumber(monthTotal, 0)}`
                          }
                        </span>
                      ) : (
                        <span className="font-inter text-sm font-semibold">
                          {monthTotal !== undefined 
                            ? isDeltaPercentage 
                              ? formatPercentage(monthTotal, 1)
                              : formatNumber(monthTotal, 0)
                            : '-'
                          }
                        </span>
                      )}
                    </TableCell>
                  );
                })}
                {viewMode === 'yearly' && [...availableYears].sort().map((year) => {
                  const yearTotal = sortedBuildings.reduce((sum, building) => {
                    const value = isDeltaPercentage
                      ? yearlyYoYData.percentDeltas[building]?.[year]
                      : yearlyYoYData.kwhDeltas[building]?.[year];
                    return sum + (value || 0);
                  }, 0);
                  
                  return (
                    <TableCell key={year} className="text-center py-3 px-2">
                      {yearTotal !== 0 ? (
                        <span className={`font-inter text-sm font-semibold ${yearTotal > 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {isDeltaPercentage 
                            ? `${yearTotal > 0 ? '+' : ''}${yearTotal.toFixed(1)}%`
                            : `${yearTotal > 0 ? '+' : ''}${formatNumber(yearTotal, 0)}`
                          }
                        </span>
                      ) : (
                        <span className="font-inter text-sm font-semibold">
                          {isDeltaPercentage ? formatPercentage(yearTotal, 1) : formatNumber(yearTotal, 0)}
                        </span>
                      )}
                    </TableCell>
                  );
                })}
                <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
                  {(() => {
                    if (viewMode === 'yearly') {
                      const grandTotal = [...availableYears].sort().reduce((yearSum, year) => {
                        const yearTotal = sortedBuildings.reduce((sum, building) => {
                          const value = isDeltaPercentage
                            ? yearlyYoYData.percentDeltas[building]?.[year]
                            : yearlyYoYData.kwhDeltas[building]?.[year];
                          return sum + (value || 0);
                        }, 0);
                        return yearSum + yearTotal;
                      }, 0);

                      return grandTotal !== 0 ? (
                        <span className={`font-inter text-sm font-semibold ${grandTotal > 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {isDeltaPercentage 
                            ? `${grandTotal > 0 ? '+' : ''}${grandTotal.toFixed(1)}%`
                            : `${grandTotal > 0 ? '+' : ''}${formatNumber(grandTotal, 0)}`
                          }
                        </span>
                      ) : (
                        <span className="font-inter text-sm font-semibold">
                          {isDeltaPercentage 
                            ? formatPercentage(grandTotal, 1)
                            : formatNumber(grandTotal, 0)
                          }
                        </span>
                      );
                    }

                    const grandTotal = sortedBuildings.reduce((sum, building) => {
                      const deltas = isDeltaPercentage 
                        ? yearOverYearDeltas[building] 
                        : yearOverYearKwhDeltas[building];
                      
                      const buildingTotal = availableMonths.reduce((monthSum, month) => {
                        const value = deltas?.[month.index];
                        const percentDelta = yearOverYearDeltas[building]?.[month.index];
                        if (value !== undefined && shouldIncludeMonth(month.index) && (!filterAnomalies || !isAnomaly(percentDelta))) {
                          return monthSum + value;
                        }
                        return monthSum;
                      }, 0);
                      
                      return sum + buildingTotal;
                    }, 0);
                    
                    return grandTotal !== 0 ? (
                      <span className={`font-inter text-sm font-semibold ${grandTotal > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {isDeltaPercentage 
                          ? `${grandTotal > 0 ? '+' : ''}${grandTotal.toFixed(1)}%`
                          : `${grandTotal > 0 ? '+' : ''}${formatNumber(grandTotal, 0)}`
                        }
                      </span>
                    ) : (
                      <span className="font-inter text-sm font-semibold">
                        {isDeltaPercentage 
                          ? formatPercentage(grandTotal, 1)
                          : formatNumber(grandTotal, 0)
                        }
                      </span>
                    );
                  })()}
                </TableCell>
                <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
                  {(() => {
                    if (viewMode === 'yearly') {
                      const sumOfRowMins = sortedBuildings.reduce((sum, building) => {
                        const values = [...availableYears]
                          .sort()
                          .map((year) => (
                            isDeltaPercentage
                              ? yearlyYoYData.percentDeltas[building]?.[year]
                              : yearlyYoYData.kwhDeltas[building]?.[year]
                          ))
                          .filter(v => v !== undefined) as number[];
                        const rowMin = values.length > 0 ? Math.min(...values) : 0;
                        return sum + rowMin;
                      }, 0);
                      const minValue = sumOfRowMins;
                      return minValue !== 0 ? (
                        <span className={minValue > 0 ? 'text-red-600' : 'text-green-600'}>
                          {isDeltaPercentage 
                            ? `${minValue > 0 ? '+' : ''}${minValue.toFixed(1)}%`
                            : `${minValue > 0 ? '+' : ''}${formatNumber(minValue, 0)}`
                          }
                        </span>
                      ) : (
                        isDeltaPercentage 
                          ? formatPercentage(minValue, 1)
                          : formatNumber(minValue, 0)
                      );
                    }

                    const allValues = sortedBuildings.flatMap(building =>
                      availableMonths
                        .map(month => {
                          const value = (isDeltaPercentage ? yearOverYearDeltas : yearOverYearKwhDeltas)[building]?.[month.index];
                          const percentDelta = yearOverYearDeltas[building]?.[month.index];
                          if (value !== undefined && (!filterAnomalies || !isAnomaly(percentDelta))) {
                            return value;
                          }
                          return undefined;
                        })
                        .filter(v => v !== undefined) as number[]
                    );
                    const minValue = allValues.length > 0 ? Math.min(...allValues) : 0;
                    return minValue !== 0 ? (
                      <span className={minValue > 0 ? 'text-red-600' : 'text-green-600'}>
                        {isDeltaPercentage 
                          ? `${minValue > 0 ? '+' : ''}${minValue.toFixed(1)}%`
                          : `${minValue > 0 ? '+' : ''}${formatNumber(minValue, 0)}`
                        }
                      </span>
                    ) : (
                      isDeltaPercentage 
                        ? formatPercentage(minValue, 1)
                        : formatNumber(minValue, 0)
                    );
                  })()}
                </TableCell>
                <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
                  {(() => {
                    if (viewMode === 'yearly') {
                      const sumOfRowMaxes = sortedBuildings.reduce((sum, building) => {
                        const values = [...availableYears]
                          .sort()
                          .map((year) => (
                            isDeltaPercentage
                              ? yearlyYoYData.percentDeltas[building]?.[year]
                              : yearlyYoYData.kwhDeltas[building]?.[year]
                          ))
                          .filter(v => v !== undefined) as number[];
                        const rowMax = values.length > 0 ? Math.max(...values) : 0;
                        return sum + rowMax;
                      }, 0);
                      const maxValue = sumOfRowMaxes;
                      return maxValue !== 0 ? (
                        <span className={maxValue > 0 ? 'text-red-600' : 'text-green-600'}>
                          {isDeltaPercentage 
                            ? `${maxValue > 0 ? '+' : ''}${maxValue.toFixed(1)}%`
                            : `${maxValue > 0 ? '+' : ''}${formatNumber(maxValue, 0)}`
                          }
                        </span>
                      ) : (
                        isDeltaPercentage 
                          ? formatPercentage(maxValue, 1)
                          : formatNumber(maxValue, 0)
                      );
                    }

                    const allValues = sortedBuildings.flatMap(building =>
                      availableMonths
                        .map(month => {
                          const value = (isDeltaPercentage ? yearOverYearDeltas : yearOverYearKwhDeltas)[building]?.[month.index];
                          const percentDelta = yearOverYearDeltas[building]?.[month.index];
                          if (value !== undefined && (!filterAnomalies || !isAnomaly(percentDelta))) {
                            return value;
                          }
                          return undefined;
                        })
                        .filter(v => v !== undefined) as number[]
                    );
                    const maxValue = allValues.length > 0 ? Math.max(...allValues) : 0;
                    return maxValue !== 0 ? (
                      <span className={maxValue > 0 ? 'text-red-600' : 'text-green-600'}>
                        {isDeltaPercentage 
                          ? `${maxValue > 0 ? '+' : ''}${maxValue.toFixed(1)}%`
                          : `${maxValue > 0 ? '+' : ''}${formatNumber(maxValue, 0)}`
                        }
                      </span>
                    ) : (
                      isDeltaPercentage 
                        ? formatPercentage(maxValue, 1)
                        : formatNumber(maxValue, 0)
                    );
                  })()}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
