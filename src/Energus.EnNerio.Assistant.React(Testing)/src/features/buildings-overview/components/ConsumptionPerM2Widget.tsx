import { useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ConsumptionMetric, MonthInfo } from '../types';
import { formatNumber } from '@/core/utils/formatters';
import { LoadingSpinner } from '@/core/components/LoadingSpinner';
import { useIsMaximized } from '@/features/buildings-overview/context/MaximizedContext';
import { EnergyCategory } from '@/types/energy-category';
import { getEnergyUnit, getPerM2Unit } from '../utils/energyUnitFormatters';

interface ConsumptionPerM2WidgetProps {
  consumptionPerM2: ConsumptionMetric[];
  consumptionPerM2Previous: ConsumptionMetric[];
  maxPerM2: number;
  selectedMonth: number;
  onMonthChange: (month: number) => void;
  availableMonths: MonthInfo[];
  selectedYear: string;
  availableYears: string[];
  onYearChange: (year: string) => void;
  isLoading?: boolean;
  error?: Error | null;
  energyCategory?: EnergyCategory;
}

export function ConsumptionPerM2Widget({
  consumptionPerM2,
  consumptionPerM2Previous,
  maxPerM2,
  selectedMonth,
  onMonthChange,
  availableMonths,
  selectedYear,
  availableYears,
  onYearChange,
  isLoading = false,
  error = null,
  energyCategory = 'electricity'
}: ConsumptionPerM2WidgetProps) {
  const [showPreviousYear, setShowPreviousYear] = useState(false);
  const previousYear = (parseInt(selectedYear) - 1).toString();
  const isMaximized = useIsMaximized();
  const unit = getEnergyUnit(energyCategory);
  const perM2Unit = getPerM2Unit(energyCategory);

  // Create a map of previous year data for quick lookup
  const previousDataMap = new Map(
    consumptionPerM2Previous.map(item => [item.building, item])
  );

  // Calculate portfolio average
  const portfolioAverage = consumptionPerM2.length > 0
    ? consumptionPerM2.reduce((sum, item) => sum + item.perM2, 0) / consumptionPerM2.length
    : 0;
  const averageBarPosition = maxPerM2 > 0 ? (portfolioAverage / maxPerM2) * 100 : 0;

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-start gap-2 sm:gap-4 mb-4 sm:mb-6">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-inter text-muted-foreground">Month:</span>
          <Select 
            value={selectedMonth.toString()} 
            onValueChange={(value) => onMonthChange(parseInt(value))}
          >
            <SelectTrigger className="w-32 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card">
              {availableMonths.map((month) => (
                <SelectItem key={month.index} value={month.index.toString()}>
                  {month.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={selectedYear}
            onValueChange={onYearChange}
          >
            <SelectTrigger className="w-24 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card">
              {availableYears.map((year) => (
                <SelectItem key={year} value={year}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2 ml-2">
            <Switch
              id="show-previous-year"
              checked={showPreviousYear}
              onCheckedChange={setShowPreviousYear}
            />
            <Label htmlFor="show-previous-year" className="text-sm font-inter text-foreground cursor-pointer">
              Show previous year
            </Label>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner text="Loading consumption data..." />
        </div>
      ) : error ? (
        <div className="bg-destructive/10 border-[1.5px] border-destructive rounded-lg p-4">
          <p className="text-destructive text-sm">Failed to load consumption data.</p>
        </div>
      ) : consumptionPerM2.length === 0 ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">No data available for the selected month.</p>
        </div>
      ) : (
        <>
          {/* Legend */}
          <div className="flex items-center gap-6 mb-4 pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-primary" />
              <span className="text-sm font-inter text-foreground">{selectedYear}</span>
            </div>
            {showPreviousYear && (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: '#AEBCC6' }} />
                <span className="text-sm font-inter text-foreground">{previousYear}</span>
              </div>
            )}
            {portfolioAverage > 0 && (
              <div className="flex items-center gap-2 ml-auto">
                <span className="text-sm font-inter text-foreground">
                  Avg: {portfolioAverage.toFixed(2)} {perM2Unit}
                </span>
              </div>
            )}
          </div>

          <div className={`${isMaximized ? 'max-h-[calc(100vh-280px)]' : 'max-h-[560px]'} overflow-y-auto`}>
            {consumptionPerM2.map(({ building, consumption, perM2, area }, index) => {
              const previousData = previousDataMap.get(building);
              const currentBarWidth = maxPerM2 > 0 ? (perM2 / maxPerM2) * 100 : 0;
              const previousBarWidth = previousData && maxPerM2 > 0 
                ? (previousData.perM2 / maxPerM2) * 100 
                : 0;
            
              return (
                <div 
                  key={building}
                  className={`flex items-center gap-3 py-1.5 px-2 ${
                    index % 2 === 0 ? 'bg-muted/20' : 'bg-card'
                  } hover:bg-primary/5 transition-colors`}
                >
                  {/* Rank + Building Name */}
                  <div className="flex items-center gap-2 w-[280px] flex-shrink-0">
                    <span className="text-xs font-inter text-muted-foreground font-medium w-6">
                      #{index + 1}
                    </span>
                    <span className="text-xs font-inter text-foreground font-medium truncate" title={building}>
                      {building}
                    </span>
                  </div>

                  {/* Bar Section */}
                  <div className="flex-1 min-w-0 space-y-0.5">
                    {/* Current Year Bar */}
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="w-full bg-muted/30 rounded-full h-4 cursor-help relative">
                          <div 
                            className="bg-primary h-full rounded-full transition-all duration-300 flex items-center justify-end px-1.5"
                            style={{ width: `${currentBarWidth}%` }}
                          >
                            {currentBarWidth > 20 && (
                              <span className="text-[10px] font-inter text-primary-foreground">
                                {formatNumber(consumption, 0)} {unit}
                              </span>
                            )}
                          </div>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <div className="text-sm space-y-1">
                          <div className="font-semibold">{building} - {selectedYear}</div>
                          <div>Total consumption: {formatNumber(consumption, 0)} {unit}</div>
                          <div>Building area: {formatNumber(area, 0)} m²</div>
                          <div>Per m²: {perM2.toFixed(2)} {perM2Unit}</div>
                        </div>
                      </TooltipContent>
                    </Tooltip>

                    {/* Previous Year Bar */}
                    {showPreviousYear && previousData && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="w-full bg-muted/30 rounded-full h-4 cursor-help relative">
                            <div 
                              className="h-full rounded-full transition-all duration-300 flex items-center justify-end px-1.5"
                              style={{ width: `${previousBarWidth}%`, backgroundColor: '#AEBCC6' }}
                            >
                              {previousBarWidth > 20 && (
                                <span className="text-[10px] font-inter text-white">
                                  {formatNumber(previousData.consumption, 0)} {unit}
                                </span>
                              )}
                            </div>
                          </div>
                        </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-sm space-y-1">
                            <div className="font-semibold">{building} - {previousYear}</div>
                            <div>Total consumption: {formatNumber(previousData.consumption, 0)} {unit}</div>
                            <div>Building area: {formatNumber(previousData.area, 0)} m²</div>
                            <div>Per m²: {previousData.perM2.toFixed(2)} {perM2Unit}</div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>

                  {/* Metrics on Right */}
                  <div className="flex flex-col items-end w-[140px] flex-shrink-0">
                    <span className="text-xs font-inter font-semibold text-foreground">
                      {perM2.toFixed(2)} {perM2Unit}
                    </span>
                    {showPreviousYear && previousData && (
                      <span className="text-xs font-inter font-semibold text-muted-foreground">
                        {previousData.perM2.toFixed(2)} {perM2Unit}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
