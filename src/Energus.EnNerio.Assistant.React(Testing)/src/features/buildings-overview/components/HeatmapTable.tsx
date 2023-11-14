import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';
import { ArrowUp, ArrowDown, Minus, Calendar, CalendarDays } from 'lucide-react';
import { SortIcon } from '@/core/components/SortIcon';
import { formatNumber } from '@/core/utils/formatters';
import { getCellStyle } from '../utils/heatmap';
import { BuildingMonthlyData, BuildingSummaries, MonthInfo } from '../types';
import type { SortDirection } from '@/core/types/common';
import { useState, useMemo } from 'react';
import { EnergyDataType } from '@/types/energy-api';
import { EnergyDataTypeToggle } from './EnergyDataTypeToggle';
import { useIsMaximized } from '@/features/buildings-overview/context/MaximizedContext';

interface HeatmapTableProps {
  filteredData: BuildingMonthlyData;
  buildingSummaries: BuildingSummaries;
  sortedBuildings: string[];
  availableMonths: MonthInfo[];
  availableYears: string[];
  selectedYear: string;
  maxValue: number;
  onYearChange: (year: string) => void;
  onSort: (key: string) => void;
  getSortDirection: (key: string) => SortDirection | null;
  allYearsData?: Record<string, { filteredData: BuildingMonthlyData; buildingSummaries: BuildingSummaries }>;
  energyDataType: EnergyDataType;
  onEnergyDataTypeChange: (type: EnergyDataType) => void;
  heatmapViewType: 'consumption' | 'yoy';
  onHeatmapViewTypeChange: (type: 'consumption' | 'yoy') => void;
  showDataTypeToggle?: boolean;
}

export function HeatmapTable({
  filteredData,
  buildingSummaries,
  sortedBuildings,
  availableMonths,
  availableYears,
  selectedYear,
  maxValue,
  onYearChange,
  onSort,
  getSortDirection,
  allYearsData,
  energyDataType,
  onEnergyDataTypeChange,
  heatmapViewType,
  onHeatmapViewTypeChange,
  showDataTypeToggle = true
}: HeatmapTableProps) {
  const [viewMode, setViewMode] = useState<'monthly' | 'yearly'>('monthly');
  const isMaximized = useIsMaximized();

  // Aggregate yearly data
  const { yearlyData, yearlySummaries, maxYearlyValue } = useMemo(() => {
    if (!allYearsData || viewMode === 'monthly') {
      return { yearlyData: {}, yearlySummaries: {}, maxYearlyValue: 0 };
    }

    const yearly: Record<string, Record<string, number>> = {};
    const summaries: Record<string, Record<string, { total: number; change: number }>> = {};
    let maxVal = 0;

    // Aggregate data by year
    availableYears.forEach(year => {
      const yearData = allYearsData[year];
      if (!yearData) return;

      Object.keys(yearData.filteredData).forEach(building => {
        if (!yearly[building]) {
          yearly[building] = {};
          summaries[building] = {};
        }

        // Sum all months for this year
        const yearTotal = Object.values(yearData.filteredData[building]).reduce((sum, val) => sum + val, 0);
        yearly[building][year] = yearTotal;
        summaries[building][year] = { total: yearTotal, change: 0 };
        
        if (yearTotal > maxVal) maxVal = yearTotal;
      });
    });

    // Calculate year-over-year changes
    const sortedYears = [...availableYears].sort();
    Object.keys(summaries).forEach(building => {
      sortedYears.forEach((year, idx) => {
        if (idx > 0 && summaries[building][year]) {
          const prevYear = sortedYears[idx - 1];
          const currentTotal = summaries[building][year].total;
          const prevTotal = summaries[building][prevYear]?.total || 0;
          
          if (prevTotal > 0) {
            summaries[building][year].change = ((currentTotal - prevTotal) / prevTotal) * 100;
          }
        }
      });
    });

    return { yearlyData: yearly, yearlySummaries: summaries, maxYearlyValue: maxVal };
  }, [allYearsData, availableYears, viewMode]);

  const getChangeIndicator = (building: string, monthIndex: number) => {
    const changeInfo = buildingSummaries[building]?.changes[monthIndex];
    if (!changeInfo || monthIndex === 0) return null;

    const { change } = changeInfo;
    
    if (Math.abs(change) < 1) {
      return <Minus className="h-3 w-3 text-muted-foreground" />;
    } else if (change > 0) {
      return <ArrowUp className={`h-3 w-3 ${change > 10 ? 'text-heatmap-alert' : 'text-red-600'}`} />;
    } else {
      return <ArrowDown className="h-3 w-3 text-green-600" />;
    }
  };

  const getYearlyChangeIndicator = (building: string, year: string) => {
    const change = yearlySummaries[building]?.[year]?.change || 0;
    const sortedYears = [...availableYears].sort();
    const yearIndex = sortedYears.indexOf(year);
    
    if (yearIndex === 0) return null;
    
    if (Math.abs(change) < 1) {
      return <Minus className="h-3 w-3 text-muted-foreground" />;
    } else if (change > 0) {
      return <ArrowUp className={`h-3 w-3 ${change > 10 ? 'text-heatmap-alert' : 'text-red-600'}`} />;
    } else {
      return <ArrowDown className="h-3 w-3 text-green-600" />;
    }
  };

  const getYearlyCellStyle = (value: number | undefined, building: string, year: string) => {
    if (!value || value === 0) return "bg-muted/10";
    
    const change = yearlySummaries[building]?.[year]?.change || 0;
    const intensity = maxYearlyValue > 0 ? value / maxYearlyValue : 0;
    
    let baseColor = "bg-heatmap-medium";
    if (intensity < 0.33) baseColor = "bg-heatmap-medium";
    else if (intensity < 0.66) baseColor = "bg-heatmap-low";
    else baseColor = "bg-heatmap-high";
    
    const alertBorder = Math.abs(change) > 10 ? "border-[1.5px] border-heatmap-alert-border" : "";
    
    return `${baseColor} ${alertBorder}`;
  };

  const getValueStyle = (value: number) => {
    if (value > 0) return 'text-green-600 dark:text-green-500';
    if (value < 0) return 'text-red-600 dark:text-red-500';
    return 'text-foreground';
  };

  return (
    <div className="block w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4 mb-4 sm:mb-6">
        <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
          <Select value={heatmapViewType} onValueChange={(value) => onHeatmapViewTypeChange(value as 'consumption' | 'yoy')}>
            <SelectTrigger className="w-[240px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="consumption">Energy Consumption</SelectItem>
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
        </div>
        {showDataTypeToggle && (
          <EnergyDataTypeToggle
            selectedType={energyDataType}
            onTypeChange={onEnergyDataTypeChange}
          />
        )}
      </div>

      <div className="mt-6 mb-6 flex flex-wrap items-center gap-6 text-xs font-inter text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-heatmap-medium rounded border-[1.5px]"></div>
          <span>Low consumption</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-heatmap-low rounded border-[1.5px]"></div>
          <span>Medium consumption</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-heatmap-high rounded border-[1.5px]"></div>
          <span>High consumption</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-heatmap-low border-[1.5px] border-heatmap-alert-border rounded"></div>
          <span>&gt;20% increase from previous month</span>
        </div>
        <div className="flex items-center gap-3 ml-4">
          <div className="flex items-center gap-1">
            <ArrowUp className="h-3 w-3 text-red-600" />
            <span>Increase</span>
          </div>
          <div className="flex items-center gap-1">
            <ArrowDown className="h-3 w-3 text-green-600" />
            <span>Decrease</span>
          </div>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <div className={viewMode === 'yearly' ? 'inline-block' : 'w-full min-w-max'}>
          <Table
            containerClassName={`w-full border-[1.5px] border-border rounded-lg ${isMaximized ? 'max-h-[calc(100vh-220px)]' : 'max-h-[620px]'}`}
            className={viewMode === 'yearly' ? 'w-auto' : 'w-full min-w-max'}
          >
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
                  className="sticky top-0 z-20 bg-background text-center font-poppins font-medium min-w-[70px] sm:min-w-[90px] py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200"
                  onClick={() => onSort(month.index.toString())}
                >
                  <div className="flex items-center justify-center gap-1">
                    {month.name}
                    <SortIcon direction={getSortDirection(month.index.toString())} />
                  </div>
                </TableHead>
              ))}
              {viewMode === 'yearly' && (() => {
                const currentYear = availableYears[availableYears.length - 1];
                const previousYear = String(parseInt(currentYear) - 1);
                
                return (
                  <>
                    <TableHead 
                      className="sticky top-0 z-20 bg-background text-center font-poppins font-medium w-[120px] py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200"
                      onClick={() => onSort(`year-${previousYear}`)}
                    >
                      <div className="flex items-center justify-center gap-1">
                        {previousYear}
                        <SortIcon direction={getSortDirection(`year-${previousYear}`)} />
                      </div>
                    </TableHead>
                    <TableHead 
                      className="sticky top-0 z-20 bg-background text-center font-poppins font-medium w-[120px] py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200"
                      onClick={() => onSort(`year-${currentYear}`)}
                    >
                      <div className="flex items-center justify-center gap-1">
                        {currentYear}
                        <SortIcon direction={getSortDirection(`year-${currentYear}`)} />
                      </div>
                    </TableHead>
                  </>
                );
              })()}
              {viewMode === 'monthly' && (
                <TableHead 
                  className="sticky top-0 z-20 bg-background text-center font-poppins font-semibold py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200 min-w-[70px]"
                  onClick={() => onSort('total')}
                >
                  <div className="flex items-center justify-center gap-1">
                    Total
                    <SortIcon direction={getSortDirection('total')} />
                  </div>
                </TableHead>
              )}
              {viewMode === 'monthly' && (
                <>
                  <TableHead 
                    className="sticky top-0 z-20 bg-background text-center font-poppins font-semibold py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200 min-w-[70px]"
                    onClick={() => onSort('min')}
                  >
                    <div className="flex items-center justify-center gap-1">
                      Min
                      <SortIcon direction={getSortDirection('min')} />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="sticky top-0 z-20 bg-background text-center font-poppins font-semibold py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200 min-w-[70px]"
                    onClick={() => onSort('max')}
                  >
                    <div className="flex items-center justify-center gap-1">
                      Max
                      <SortIcon direction={getSortDirection('max')} />
                    </div>
                  </TableHead>
                </>
              )}
              {viewMode === 'yearly' && (
                <>
                  <TableHead 
                    className="sticky top-0 z-20 bg-background text-center font-poppins font-medium w-[150px] py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200 whitespace-nowrap"
                    onClick={() => onSort('monthlyAverage')}
                  >
                    <div className="flex items-center justify-center gap-1">
                      Current Year Avg
                      <SortIcon direction={getSortDirection('monthlyAverage')} />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="sticky top-0 z-20 bg-background text-center font-poppins font-medium w-[140px] py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200 whitespace-nowrap"
                    onClick={() => onSort('difference')}
                  >
                    <div className="flex items-center justify-center gap-1">
                      Difference, kWh
                      <SortIcon direction={getSortDirection('difference')} />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="sticky top-0 z-20 bg-background text-center font-poppins font-medium w-[140px] py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200 whitespace-nowrap"
                    onClick={() => onSort('differencePercent')}
                  >
                    <div className="flex items-center justify-center gap-1">
                      Difference, %
                      <SortIcon direction={getSortDirection('differencePercent')} />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="sticky top-0 z-20 bg-background text-center font-poppins font-medium w-[150px] py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200 whitespace-nowrap"
                    onClick={() => onSort('forecast')}
                  >
                    <div className="flex items-center justify-center gap-1">
                      Forecast (Full Year)
                      <SortIcon direction={getSortDirection('forecast')} />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="sticky top-0 z-20 bg-background text-center font-poppins font-medium w-[160px] py-4 cursor-pointer hover:bg-primary/10 transition-colors duration-200 whitespace-nowrap"
                    onClick={() => onSort('predictedSavings')}
                  >
                    <div className="flex items-center justify-center gap-1">
                      Predicted Savings
                      <SortIcon direction={getSortDirection('predictedSavings')} />
                    </div>
                  </TableHead>
                </>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedBuildings.map(building => {
              const summary = buildingSummaries[building];
              return (
                <TableRow key={building} className="border-b-[1.5px] hover:bg-primary/5 transition-colors duration-200 group">
                  <TableCell className="font-inter text-foreground py-3 px-4 whitespace-nowrap">
                    {building}
                  </TableCell>
                  {viewMode === 'monthly' && availableMonths.map((month) => {
                    const value = filteredData[building]?.[month.index];
                    const indicator = getChangeIndicator(building, month.index);
                    const changeInfo = buildingSummaries[building]?.changes[month.index];
                    
                    return (
                      <TableCell 
                        key={month.name} 
                        className={`text-center py-3 px-2 transition-all duration-200 ${getCellStyle(value, building, month.index, maxValue, buildingSummaries)}`}
                      >
                        {value !== undefined && value > 0 ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="flex items-center justify-center gap-1 cursor-help">
                                <span className="font-inter text-sm">
                                  {formatNumber(value, 0)}
                                </span>
                                {indicator && indicator}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <div className="text-sm">
                                <div className="font-semibold">{formatNumber(value, 0)} kWh</div>
                                {changeInfo && month.index > 0 && (
                                  <div className="text-muted-foreground">
                                    Change: {changeInfo.change > 0 ? '+' : ''}{changeInfo.change.toFixed(1)}%
                                  </div>
                                )}
                                {month.index === 0 && (
                                  <div className="text-muted-foreground text-xs">
                                    No previous month data
                                  </div>
                                )}
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          <div className="flex items-center justify-center gap-1">
                            <span className="font-inter text-sm">
                              {formatNumber(value, 0)}
                            </span>
                            {indicator && indicator}
                          </div>
                        )}
                      </TableCell>
                    );
                  })}
                  {viewMode === 'yearly' && (() => {
                    const currentYear = availableYears[availableYears.length - 1];
                    const previousYear = String(parseInt(currentYear) - 1);
                    const currentValue = yearlyData[building]?.[currentYear] || 0;
                    const previousValue = yearlyData[building]?.[previousYear] || 0;
                    const currentIndicator = getYearlyChangeIndicator(building, currentYear);
                    const previousIndicator = getYearlyChangeIndicator(building, previousYear);
                    const currentChange = yearlySummaries[building]?.[currentYear]?.change || 0;
                    const previousChange = yearlySummaries[building]?.[previousYear]?.change || 0;
                    
                    return (
                      <>
                        <TableCell
                          className={`text-center py-3 px-2 transition-all duration-200 ${getYearlyCellStyle(previousValue, building, previousYear)}`}
                        >
                          {previousValue > 0 ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center justify-center gap-1 cursor-help">
                                  <span className="font-inter text-sm">
                                    {formatNumber(previousValue, 0)}
                                  </span>
                                  {previousIndicator && previousIndicator}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="text-sm">
                                  <div className="font-semibold">{formatNumber(previousValue, 0)} kWh</div>
                                  {[...availableYears].sort().indexOf(previousYear) > 0 && (
                                    <div className="text-muted-foreground">
                                      YoY Change: {previousChange > 0 ? '+' : ''}{previousChange.toFixed(1)}%
                                    </div>
                                  )}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <span className="font-inter text-sm">-</span>
                          )}
                        </TableCell>
                        <TableCell
                          className={`text-center py-3 px-2 transition-all duration-200 ${getYearlyCellStyle(currentValue, building, currentYear)}`}
                        >
                          {currentValue > 0 ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center justify-center gap-1 cursor-help">
                                  <span className="font-inter text-sm">
                                    {formatNumber(currentValue, 0)}
                                  </span>
                                  {currentIndicator && currentIndicator}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="text-sm">
                                  <div className="font-semibold">{formatNumber(currentValue, 0)} kWh</div>
                                  {[...availableYears].sort().indexOf(currentYear) > 0 && (
                                    <div className="text-muted-foreground">
                                      YoY Change: {currentChange > 0 ? '+' : ''}{currentChange.toFixed(1)}%
                                    </div>
                                  )}
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <span className="font-inter text-sm">-</span>
                          )}
                        </TableCell>
                      </>
                    );
                  })()}
                  {viewMode === 'monthly' && (
                    <TableCell className="text-center font-inter font-semibold py-3 bg-muted/20">
                      {formatNumber(summary?.total, 0)}
                    </TableCell>
                  )}
                  {viewMode === 'monthly' && (
                    <>
                      <TableCell className="text-center font-inter font-semibold py-3 bg-muted/20">
                        {formatNumber(summary?.min, 0)}
                      </TableCell>
                      <TableCell className="text-center font-inter font-semibold py-3 bg-muted/20">
                        {formatNumber(summary?.max, 0)}
                      </TableCell>
                    </>
                  )}
                  {viewMode === 'yearly' && (() => {
                    const currentYear = availableYears[availableYears.length - 1];
                    const previousYear = String(parseInt(currentYear) - 1);
                    
                    // Calculate months with data and months left
                    const currentYearMonthlyData = allYearsData?.[currentYear]?.filteredData[building] || {};
                    const monthsWithDataCount = Object.keys(currentYearMonthlyData).filter(m => currentYearMonthlyData[parseInt(m)] > 0).length;
                    const monthsWithDataNumbers = Object.keys(currentYearMonthlyData).map(m => parseInt(m)).filter(m => currentYearMonthlyData[m] > 0);
                    const lastMonthWithData = monthsWithDataNumbers.length > 0 ? Math.max(...monthsWithDataNumbers) : 0;
                    const monthsLeft = 12 - (lastMonthWithData + 1);
                    
                    // Get current and previous year totals
                    const currentYearTotal = yearlyData[building]?.[currentYear] || 0;
                    const previousYearTotal = yearlyData[building]?.[previousYear] || 0;
                    
                    // Calculate metrics
                    const monthlyAverage = monthsWithDataCount > 0 ? currentYearTotal / monthsWithDataCount : 0;
                    const difference = previousYearTotal - currentYearTotal;
                    const forecast = currentYearTotal + (monthsLeft * monthlyAverage);
                    const predictedSavings = difference - (monthsLeft * monthlyAverage);
                    
                    return (
                      <>
                        {/* Current Year Monthly Average */}
                        <TableCell className="text-center font-inter py-3 bg-muted/10">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="cursor-help">
                                {formatNumber(monthlyAverage, 0)}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>
                              <div className="text-sm">
                                <div className="font-semibold">{formatNumber(monthlyAverage, 0)} kWh/month</div>
                                <div className="text-muted-foreground">
                                  {currentYear} Total: {formatNumber(currentYearTotal, 0)} kWh
                                </div>
                                <div className="text-muted-foreground">
                                  Months with data: {monthsWithDataCount}
                                </div>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                        
      {/* Difference kWh */}
      <TableCell className="text-center font-inter py-3 bg-muted/10">
        <Tooltip>
          <TooltipTrigger asChild>
            <span className={`cursor-help font-semibold ${getValueStyle(difference)}`}>
              {difference > 0 ? '+' : ''}{formatNumber(difference, 0)}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-sm">
              <div className="font-semibold">
                {difference > 0 ? 'Savings' : 'Increase'}: {formatNumber(Math.abs(difference), 0)} kWh
              </div>
              <div className="text-muted-foreground">
                {previousYear}: {formatNumber(previousYearTotal, 0)} kWh
              </div>
              <div className="text-muted-foreground">
                {currentYear}: {formatNumber(currentYearTotal, 0)} kWh
              </div>
            </div>
          </TooltipContent>
        </Tooltip>
      </TableCell>
      
      {/* Difference % */}
      <TableCell className="text-center font-inter py-3 bg-muted/10">
        <Tooltip>
          <TooltipTrigger asChild>
            <span className={`cursor-help font-semibold ${getValueStyle(difference)}`}>
              {previousYearTotal > 0 
                ? `${difference > 0 ? '+' : ''}${formatNumber((difference / previousYearTotal) * 100, 1)}%`
                : '-'}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            <div className="text-sm">
              <div className="font-semibold">
                {difference > 0 ? 'Savings' : 'Increase'}: {previousYearTotal > 0 ? `${formatNumber(Math.abs((difference / previousYearTotal) * 100), 1)}%` : '-'}
              </div>
              <div className="text-muted-foreground">
                Based on {previousYear} consumption
              </div>
            </div>
          </TooltipContent>
        </Tooltip>
      </TableCell>
                        
                        {/* Forecast for Full Year */}
                        <TableCell className="text-center font-inter py-3 bg-muted/10">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="cursor-help">
                                {formatNumber(forecast, 0)}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>
                              <div className="text-sm">
                                <div className="font-semibold">Forecast: {formatNumber(forecast, 0)} kWh</div>
                                <div className="text-muted-foreground">
                                  Current: {formatNumber(currentYearTotal, 0)} kWh
                                </div>
                                <div className="text-muted-foreground">
                                  + {monthsLeft} months × {formatNumber(monthlyAverage, 0)} kWh
                                </div>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                        
                        {/* Predicted Savings */}
                        <TableCell className="text-center font-inter py-3 bg-muted/10">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className={`cursor-help font-semibold ${getValueStyle(predictedSavings)}`}>
                                {predictedSavings > 0 ? '+' : ''}{formatNumber(predictedSavings, 0)}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>
                              <div className="text-sm">
                                <div className="font-semibold">
                                  {predictedSavings > 0 ? 'Predicted Savings' : 'Predicted Increase'}: {formatNumber(Math.abs(predictedSavings), 0)} kWh
                                </div>
                                <div className="text-muted-foreground">
                                  {previousYear} Total: {formatNumber(previousYearTotal, 0)} kWh
                                </div>
                                <div className="text-muted-foreground">
                                  {currentYear} Forecast: {formatNumber(forecast, 0)} kWh
                                </div>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                      </>
                    );
                  })()}
                </TableRow>
              );
            })}
            
            {/* Total Row */}
            <TableRow className="border-t-[1.5px] border-border bg-muted/30 font-semibold">
              <TableCell className="font-inter font-semibold text-foreground py-3 px-4">
                Total
              </TableCell>
              {viewMode === 'monthly' && availableMonths.map((month, idx) => {
                const monthTotal = sortedBuildings.reduce((sum, building) => {
                  const value = filteredData[building]?.[month.index] || 0;
                  return sum + value;
                }, 0);
                
                return (
                  <TableCell 
                    key={month.name} 
                    className="text-center py-3 px-2"
                  >
                    {monthTotal > 0 ? (
                      <span className="font-inter text-sm font-semibold text-foreground">
                        {formatNumber(monthTotal, 0)}
                      </span>
                    ) : (
                      <span className="font-inter text-sm text-muted-foreground">-</span>
                    )}
                  </TableCell>
                );
              })}
              {viewMode === 'yearly' && (() => {
                const currentYear = availableYears[availableYears.length - 1];
                const previousYear = String(parseInt(currentYear) - 1);
                const currentYearTotal = sortedBuildings.reduce(
                  (sum, building) => sum + (yearlyData[building]?.[currentYear] || 0),
                  0
                );
                const previousYearTotal = sortedBuildings.reduce(
                  (sum, building) => sum + (yearlyData[building]?.[previousYear] || 0),
                  0
                );
                
                return (
                  <>
                    <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
                      {formatNumber(previousYearTotal, 0)}
                    </TableCell>
                    <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
                      {formatNumber(currentYearTotal, 0)}
                    </TableCell>
                  </>
                );
              })()}
              {viewMode === 'monthly' && (
                <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
                  {(() => {
                    const grandTotal = sortedBuildings.reduce((sum, building) => {
                      return sum + (buildingSummaries[building]?.total || 0);
                    }, 0);
                    return formatNumber(grandTotal, 0);
                  })()}
                </TableCell>
              )}
              {viewMode === 'monthly' && (
                <>
                  <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
                    {(() => {
                      const allMins = sortedBuildings.map(building => buildingSummaries[building]?.min || 0);
                      return formatNumber(Math.min(...allMins), 0);
                    })()}
                  </TableCell>
                  <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
                    {(() => {
                      const allMaxs = sortedBuildings.map(building => buildingSummaries[building]?.max || 0);
                      return formatNumber(Math.max(...allMaxs), 0);
                    })()}
                  </TableCell>
                </>
              )}
              {viewMode === 'yearly' && (() => {
                const currentYear = availableYears[availableYears.length - 1];
                const previousYear = String(parseInt(currentYear) - 1);
                
                let totalMonthlyAverage = 0;
                let totalDifference = 0;
                let totalForecast = 0;
                let totalPredictedSavings = 0;
                
                sortedBuildings.forEach(building => {
                  const currentYearMonthlyData = allYearsData?.[currentYear]?.filteredData[building] || {};
                  const monthsWithDataCount = Object.keys(currentYearMonthlyData).filter(m => currentYearMonthlyData[parseInt(m)] > 0).length;
                  const monthsWithDataNumbers = Object.keys(currentYearMonthlyData).map(m => parseInt(m)).filter(m => currentYearMonthlyData[m] > 0);
                  const lastMonthWithData = monthsWithDataNumbers.length > 0 ? Math.max(...monthsWithDataNumbers) : 0;
                  const monthsLeft = 12 - (lastMonthWithData + 1);
                  
                  const currentYearTotal = yearlyData[building]?.[currentYear] || 0;
                  const previousYearTotal = yearlyData[building]?.[previousYear] || 0;
                  
                  const monthlyAverage = monthsWithDataCount > 0 ? currentYearTotal / monthsWithDataCount : 0;
                  const difference = previousYearTotal - currentYearTotal;
                  const forecast = currentYearTotal + (monthsLeft * monthlyAverage);
                  const predictedSavings = difference - (monthsLeft * monthlyAverage);
                  
                  totalMonthlyAverage += monthlyAverage;
                  totalDifference += difference;
                  totalForecast += forecast;
                  totalPredictedSavings += predictedSavings;
                });
                
                return (
                  <>
                    {/* Total Monthly Average */}
                    <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
                      {formatNumber(totalMonthlyAverage, 0)}
                    </TableCell>
                    
      {/* Total Difference kWh */}
      <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
        <span className={getValueStyle(totalDifference)}>
          {totalDifference > 0 ? '+' : ''}{formatNumber(totalDifference, 0)}
        </span>
      </TableCell>
      
      {/* Total Difference % */}
      <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
        <span className={getValueStyle(totalDifference)}>
          {(() => {
            const currentYear = availableYears[availableYears.length - 1];
            const previousYear = String(parseInt(currentYear) - 1);
            const previousYearTotal = sortedBuildings.reduce(
              (sum, building) => sum + (yearlyData[building]?.[previousYear] || 0),
              0
            );
            return previousYearTotal > 0 
              ? `${totalDifference > 0 ? '+' : ''}${formatNumber((totalDifference / previousYearTotal) * 100, 1)}%`
              : '-';
          })()}
        </span>
      </TableCell>
                    
                    {/* Total Forecast */}
                    <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
                      {formatNumber(totalForecast, 0)}
                    </TableCell>
                    
                    {/* Total Predicted Savings */}
                    <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
                      <span className={getValueStyle(totalPredictedSavings)}>
                        {totalPredictedSavings > 0 ? '+' : ''}{formatNumber(totalPredictedSavings, 0)}
                      </span>
                    </TableCell>
                  </>
                );
              })()}
            </TableRow>
          </TableBody>
        </Table>
        </div>
      </div>
    </div>
  );
}
