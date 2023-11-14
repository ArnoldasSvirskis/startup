import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { formatNumber } from '@/core/utils/formatters';
import { getDeltaCellStyle } from '../utils/heatmap';
import { buildingKwhData } from '@/data/building-kwh-data';
import { BuildingMonthlyData, DeltaData, MonthInfo } from '../types';

interface DeltaTableProps {
  filteredData: BuildingMonthlyData;
  sortedBuildings: string[];
  availableMonths: MonthInfo[];
  selectedYear: string;
  yearOverYearDeltas: DeltaData;
  yearOverYearKwhDeltas: DeltaData;
  isDeltaPercentage: boolean;
  onToggleDeltaType: () => void;
}

export function DeltaTable({
  filteredData,
  sortedBuildings,
  availableMonths,
  selectedYear,
  yearOverYearDeltas,
  yearOverYearKwhDeltas,
  isDeltaPercentage,
  onToggleDeltaType
}: DeltaTableProps) {
  return (
    <div className="widget-card p-3 sm:p-4 md:p-6 w-full">
      <div className="mb-4 sm:mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h3 className="text-base sm:text-lg font-poppins font-semibold text-foreground">
              Electricity Consumption Deltas, {isDeltaPercentage ? '%' : 'kWh'}
            </h3>
            <p className="text-xs sm:text-sm font-inter text-muted-foreground mt-1 sm:mt-2">
              Month-to-month changes within {selectedYear}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onToggleDeltaType}
            className="font-inter whitespace-nowrap"
          >
            Show {isDeltaPercentage ? 'kWh' : '%'}
          </Button>
        </div>
      </div>

      <div className="border-[1.5px] border-border rounded-lg overflow-x-auto">
        <div className="min-w-max">
          <Table containerClassName="max-h-[calc(100vh-200px)]">
          <TableHeader className="sticky top-0 z-10 bg-background">
            <TableRow className="border-b-[1.5px] hover:bg-transparent">
              <TableHead className="sticky top-0 z-20 bg-background font-poppins font-medium min-w-[140px] sm:min-w-[180px] py-4">
                Building
              </TableHead>
            {availableMonths.map((month) => (
              <TableHead 
                key={month.name} 
                className="sticky top-0 z-20 bg-background text-center font-poppins font-medium min-w-[70px] sm:min-w-[90px] py-4"
              >
                {month.name}
              </TableHead>
            ))}
            <TableHead className="sticky top-0 z-20 bg-background text-center font-poppins font-semibold min-w-[70px] py-4">
              Total
            </TableHead>
            <TableHead className="sticky top-0 z-20 bg-background text-center font-poppins font-semibold min-w-[70px] py-4">
              Min
            </TableHead>
            <TableHead className="sticky top-0 z-20 bg-background text-center font-poppins font-semibold min-w-[70px] py-4">
              Max
            </TableHead>
          </TableRow>
          </TableHeader>
          <TableBody>
          {sortedBuildings.map(building => {
            const percentDeltas = yearOverYearDeltas[building] || {};
            const kwhDeltas = yearOverYearKwhDeltas[building] || {};
            const deltas = isDeltaPercentage ? percentDeltas : kwhDeltas;
            const totalDelta = Object.values(deltas).reduce((sum, val) => sum + val, 0);
            
            return (
                <TableRow key={building} className="border-b-[1.5px] hover:bg-primary/5 transition-colors duration-200">
                  <TableCell className="font-inter text-foreground py-3 px-4 whitespace-nowrap">
                    {building}
                  </TableCell>
              {availableMonths.map((month) => {
                const percentDelta = percentDeltas[month.index];
                const kwhDelta = kwhDeltas[month.index];
                const delta = isDeltaPercentage ? percentDelta : kwhDelta;
                const hasDelta = delta !== undefined && !isNaN(delta);
                
                return (
                  <TableCell 
                    key={month.name}
                    className={`text-center py-3 px-2 transition-all duration-200 ${getDeltaCellStyle(percentDelta)}`}
                  >
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="cursor-help">
                              {hasDelta ? (
                                <span className="font-inter text-sm">
                                  {isDeltaPercentage 
                                    ? `${delta > 0 ? '+' : ''}${delta.toFixed(1)}%`
                                    : `${delta > 0 ? '+' : ''}${formatNumber(delta, 0)}`
                                  }
                                </span>
                              ) : (
                                <span className="font-inter text-sm text-muted-foreground">-</span>
                              )}
                            </div>
                          </TooltipTrigger>
                        <TooltipContent>
                          <div className="text-sm space-y-1">
                            <div className="font-semibold">{building} - {month.name}</div>
                            <div>Current: {formatNumber(filteredData[building]?.[month.index], 0)} kWh</div>
                            <div>Previous: {formatNumber(
                              month.index === 0 
                                ? buildingKwhData.find(item => item.building === building && new Date(item.date).getFullYear().toString() === (parseInt(selectedYear) - 1).toString() && new Date(item.date).getMonth() === 11)?.kwh
                                : filteredData[building]?.[month.index - 1],
                              0
                            )} kWh</div>
                            <div>Delta: {percentDelta !== undefined ? `${percentDelta > 0 ? '+' : ''}${percentDelta.toFixed(1)}%` : '-'} / {kwhDelta !== undefined ? `${kwhDelta > 0 ? '+' : ''}${formatNumber(kwhDelta, 0)} kWh` : '-'}</div>
                          </div>
                        </TooltipContent>
                        </Tooltip>
                      </TableCell>
                    );
                  })}
              <TableCell className="text-center font-inter font-semibold py-3 bg-muted/20">
                {totalDelta !== 0 ? (
                  <span className={totalDelta > 0 ? 'text-red-600' : 'text-green-600'}>
                    {isDeltaPercentage 
                      ? `${totalDelta > 0 ? '+' : ''}${totalDelta.toFixed(1)}%`
                      : `${totalDelta > 0 ? '+' : ''}${formatNumber(totalDelta, 0)}`
                    }
                  </span>
                ) : (
                  <span className="text-muted-foreground">-</span>
                )}
              </TableCell>
              <TableCell className="text-center font-inter font-semibold py-3 bg-muted/20">
                {(() => {
                  const values = availableMonths
                    .map(month => deltas[month.index])
                    .filter(v => v !== undefined && !isNaN(v)) as number[];
                  const minValue = values.length > 0 ? Math.min(...values) : 0;
                  return minValue !== 0 ? (
                    <span className={minValue > 0 ? 'text-red-600' : 'text-green-600'}>
                      {isDeltaPercentage 
                        ? `${minValue > 0 ? '+' : ''}${minValue.toFixed(1)}%`
                        : `${minValue > 0 ? '+' : ''}${formatNumber(minValue, 0)}`
                      }
                    </span>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  );
                })()}
              </TableCell>
              <TableCell className="text-center font-inter font-semibold py-3 bg-muted/20">
                {(() => {
                  const values = availableMonths
                    .map(month => deltas[month.index])
                    .filter(v => v !== undefined && !isNaN(v)) as number[];
                  const maxValue = values.length > 0 ? Math.max(...values) : 0;
                  return maxValue !== 0 ? (
                    <span className={maxValue > 0 ? 'text-red-600' : 'text-green-600'}>
                      {isDeltaPercentage 
                        ? `${maxValue > 0 ? '+' : ''}${maxValue.toFixed(1)}%`
                        : `${maxValue > 0 ? '+' : ''}${formatNumber(maxValue, 0)}`
                      }
                    </span>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  );
                })()}
              </TableCell>
            </TableRow>
              );
            })}
            {/* Total Row */}
            <TableRow className="border-t-[1.5px] bg-muted/30 font-semibold">
              <TableCell className="font-inter font-semibold text-foreground py-3 px-4">
                Total
              </TableCell>
              {availableMonths.map((month) => {
                const currentMonthTotal = sortedBuildings.reduce((sum, building) => {
                  return sum + (filteredData[building]?.[month.index] || 0);
                }, 0);
                
                const prevMonthTotal = sortedBuildings.reduce((sum, building) => {
                  if (month.index === 0) {
                    const prevYearValue = buildingKwhData.find(item => 
                      item.building === building && 
                      new Date(item.date).getFullYear().toString() === (parseInt(selectedYear) - 1).toString() && 
                      new Date(item.date).getMonth() === 11
                    )?.kwh || 0;
                    return sum + prevYearValue;
                  } else {
                    return sum + (filteredData[building]?.[month.index - 1] || 0);
                  }
                }, 0);
                
                const totalKwhDiff = currentMonthTotal - prevMonthTotal;
                const totalPercentDiff = prevMonthTotal > 0 ? ((currentMonthTotal - prevMonthTotal) / prevMonthTotal) * 100 : 0;
                
                return (
                  <TableCell 
                    key={month.name} 
                    className="text-center font-inter font-semibold py-3 px-2"
                  >
                    {totalKwhDiff !== 0 ? (
                      <span className={totalKwhDiff > 0 ? 'text-red-600' : 'text-green-600'}>
                        {isDeltaPercentage 
                          ? `${totalPercentDiff > 0 ? '+' : ''}${totalPercentDiff.toFixed(1)}%`
                          : `${totalKwhDiff > 0 ? '+' : ''}${formatNumber(totalKwhDiff, 0)}`
                        }
                      </span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                );
              })}
            <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
              {(() => {
                if (isDeltaPercentage) {
                  const totalPercentDelta = sortedBuildings.reduce((sum, building) => {
                    const percentDeltas = yearOverYearDeltas[building] || {};
                    const buildingTotalPercent = Object.values(percentDeltas).reduce((buildingSum, delta) => {
                      if (delta === undefined || Number.isNaN(delta)) return buildingSum;
                      return buildingSum + delta;
                    }, 0);
                    return sum + buildingTotalPercent;
                  }, 0);

                  return totalPercentDelta !== 0 ? (
                    <span className={totalPercentDelta > 0 ? 'text-red-600' : 'text-green-600'}>
                      {`${totalPercentDelta > 0 ? '+' : ''}${totalPercentDelta.toFixed(1)}%`}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  );
                }

                const totalKwhDelta = sortedBuildings.reduce((sum, building) => {
                  const kwhDeltas = yearOverYearKwhDeltas[building] || {};
                  const buildingTotalDelta = Object.values(kwhDeltas).reduce((buildingSum, delta) => {
                    return buildingSum + (delta ?? 0);
                  }, 0);
                  return sum + buildingTotalDelta;
                }, 0);

                return totalKwhDelta !== 0 ? (
                  <span className={totalKwhDelta > 0 ? 'text-red-600' : 'text-green-600'}>
                    {`${totalKwhDelta > 0 ? '+' : ''}${formatNumber(totalKwhDelta, 0)}`}
                  </span>
                ) : (
                  <span className="text-muted-foreground">-</span>
                );
              })()}
            </TableCell>
            <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
              {(() => {
                const allValues = sortedBuildings.flatMap(building => {
                  const deltas = isDeltaPercentage ? yearOverYearDeltas[building] : yearOverYearKwhDeltas[building];
                  return availableMonths
                    .map(month => deltas?.[month.index])
                    .filter(v => v !== undefined && !isNaN(v)) as number[];
                });
                const minValue = allValues.length > 0 ? Math.min(...allValues) : 0;
                return minValue !== 0 ? (
                  <span className={minValue > 0 ? 'text-red-600' : 'text-green-600'}>
                    {isDeltaPercentage 
                      ? `${minValue > 0 ? '+' : ''}${minValue.toFixed(1)}%`
                      : `${minValue > 0 ? '+' : ''}${formatNumber(minValue, 0)}`
                    }
                  </span>
                ) : (
                  <span className="text-muted-foreground">-</span>
                );
              })()}
            </TableCell>
            <TableCell className="text-center font-inter font-semibold py-3 bg-muted/40">
              {(() => {
                const allValues = sortedBuildings.flatMap(building => {
                  const deltas = isDeltaPercentage ? yearOverYearDeltas[building] : yearOverYearKwhDeltas[building];
                  return availableMonths
                    .map(month => deltas?.[month.index])
                    .filter(v => v !== undefined && !isNaN(v)) as number[];
                });
                const maxValue = allValues.length > 0 ? Math.max(...allValues) : 0;
                return maxValue !== 0 ? (
                  <span className={maxValue > 0 ? 'text-red-600' : 'text-green-600'}>
                    {isDeltaPercentage 
                      ? `${maxValue > 0 ? '+' : ''}${maxValue.toFixed(1)}%`
                      : `${maxValue > 0 ? '+' : ''}${formatNumber(maxValue, 0)}`
                    }
                  </span>
                ) : (
                  <span className="text-muted-foreground">-</span>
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
