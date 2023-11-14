import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SortIcon } from "@/core/components/SortIcon";
import { TrendIndicator } from "@/core/components/TrendIndicator";
import { formatValue, formatPercentage, formatNumber } from "@/core/utils/formatters";
import { TrendType, SortDirection } from "@/core/types/common";
import { BuildingComparison } from "../types";

interface ComparisonTableProps {
  buildingData: BuildingComparison[];
  selectedYears: number[];
  monthName: string;
  totalRowData: any;
  onSort: (key: string) => void;
  getSortDirection: (key: string) => SortDirection | null;
  filterAnomalies?: boolean;
  anomalyBuildingKeys?: Set<string>;
}

export function ComparisonTable({
  buildingData,
  selectedYears,
  monthName,
  totalRowData,
  onSort,
  getSortDirection,
  filterAnomalies = false,
  anomalyBuildingKeys = new Set()
}: ComparisonTableProps) {
  const getTrendType = (value: number): TrendType => {
    if (value > 0) return 'up';
    if (value < 0) return 'down';
    return 'flat';
  };

  const getTrendColor = (value: number): string => {
    if (value > 0) return 'text-red-600';
    if (value < 0) return 'text-green-600';
    return 'text-gray-400';
  };

  // Split data into normal and anomaly rows using pre-determined anomaly list from Total view
  const { normalData, anomalyData } = buildingData.reduce<{
    normalData: BuildingComparison[];
    anomalyData: BuildingComparison[];
  }>(
    (acc, item) => {
      // Use pre-determined anomaly list based on Total view data
      const isAnomaly = anomalyBuildingKeys.has(item.building);
      
      if (filterAnomalies && isAnomaly) {
        acc.anomalyData.push(item);
      } else {
        acc.normalData.push(item);
      }
      
      return acc;
    },
    { normalData: [], anomalyData: [] }
  );

  // Calculate adjusted totals based on displayed data (excluding filtered anomalies)
  const displayedData = filterAnomalies ? normalData : buildingData;
  
  const adjustedTotalRowData = {
    yearTotals: selectedYears.map(year => {
      const total = displayedData.reduce((sum, item) => sum + (item.yearData[year] || 0), 0);
      return { year, total };
    }),
    differenceTotals: selectedYears.length > 1 && displayedData[0]?.differences 
      ? displayedData[0].differences.map((_, index) => {
          const totalDiff = displayedData.reduce((sum, item) => 
            sum + (item.differences[index]?.numeric || 0), 0);
          
          const sortedYears = [...selectedYears].sort((a, b) => a - b);
          const currentYear = sortedYears[index + 1];
          const previousYear = sortedYears[index];
          
          const currentTotal = displayedData.reduce((sum, item) => 
            sum + (item.yearData[currentYear] || 0), 0);
          const previousTotal = displayedData.reduce((sum, item) => 
            sum + (item.yearData[previousYear] || 0), 0);
          const totalPercentage = previousTotal !== 0 
            ? ((currentTotal - previousTotal) / previousTotal) * 100 
            : 0;
          
          return { index, totalDiff, totalPercentage };
        })
      : []
  };

  const finalTotalRowData = filterAnomalies ? adjustedTotalRowData : totalRowData;

  if (selectedYears.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground font-inter">
        Please select at least one year to compare
      </div>
    );
  }

  if (buildingData.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground font-inter">
        No data available for {monthName} in selected years
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead 
              className="text-left py-4 px-6 font-poppins font-semibold text-foreground cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => onSort('building')}
            >
              <div className="flex items-center">
                Building
                <SortIcon direction={getSortDirection('building')} />
              </div>
            </TableHead>
            {selectedYears.map(year => (
              <TableHead 
                key={year}
                className="text-center py-4 px-6 font-poppins font-semibold text-foreground cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => onSort(`year-${year}`)}
              >
                <div className="flex items-center justify-center">
                  {monthName} {year} (kWh)
                  <SortIcon direction={getSortDirection(`year-${year}`)} />
                </div>
              </TableHead>
            ))}
            {selectedYears.length > 1 && buildingData[0]?.differences.map((diff, index) => (
              <>
                <TableHead 
                  key={`diff-percent-${index}`}
                  className="text-center py-4 px-6 font-poppins font-semibold text-foreground cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => onSort(`diff-${index}`)}
                >
                  <div className="flex items-center justify-center">
                    Difference, % ({diff.years})
                    <SortIcon direction={getSortDirection(`diff-${index}`)} />
                  </div>
                </TableHead>
                <TableHead 
                  key={`diff-kwh-${index}`}
                  className="text-center py-4 px-6 font-poppins font-semibold text-foreground"
                >
                  <div className="flex items-center justify-center">
                    Difference, kWh ({diff.years})
                  </div>
                </TableHead>
              </>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {/* Normal Data Rows */}
          {normalData.map((item) => (
            <TableRow 
              key={item.rowKey}
              className="hover:bg-muted/50 transition-colors"
            >
              <TableCell className="py-3 px-6 font-inter font-medium text-foreground whitespace-nowrap">
                {item.building}
              </TableCell>
              {selectedYears.map(year => (
                <TableCell key={year} className="text-center py-3 px-6">
                  <span className="font-inter text-sm font-medium text-foreground">
                    {formatNumber(item.yearData[year] || 0)}
                  </span>
                </TableCell>
              ))}
              {selectedYears.length > 1 && item.differences.map((diff, index) => (
                <>
                  <TableCell key={`diff-percent-${index}`} className="text-center py-3 px-6">
                    <div className="flex items-center justify-center gap-1">
                      <TrendIndicator 
                        type={getTrendType(diff.numeric)} 
                        className={getTrendColor(diff.numeric)}
                      />
                      <span className="font-inter text-sm font-medium text-foreground">
                        {diff.percentage === undefined ? 'N/A' : formatPercentage(diff.percentage)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell key={`diff-kwh-${index}`} className="text-center py-3 px-6">
                    <div className="flex items-center justify-center gap-1">
                      <TrendIndicator 
                        type={getTrendType(diff.numeric)} 
                        className={getTrendColor(diff.numeric)}
                      />
                      <span className="font-inter text-sm font-medium text-foreground">
                        {diff.numeric > 0 ? '+' : diff.numeric < 0 ? '-' : ''}{formatNumber(Math.abs(diff.numeric))}
                      </span>
                    </div>
                  </TableCell>
                </>
              ))}
            </TableRow>
          ))}

          {/* Anomaly Separator and Data */}
          {filterAnomalies && anomalyData.length > 0 && (
            <>
              <TableRow className="bg-orange-50 dark:bg-orange-950/20">
                <TableCell 
                  colSpan={selectedYears.length + 1 + (selectedYears.length > 1 ? (buildingData[0]?.differences.length || 0) * 2 : 0)}
                  className="py-2 px-6 text-center font-inter font-semibold text-orange-600 dark:text-orange-400"
                >
                  ⚠️ Filtered Anomalies (Changes ≥50% or no previous data) - {anomalyData.length} building{anomalyData.length !== 1 ? 's' : ''}
                </TableCell>
              </TableRow>
              {anomalyData.map((item) => (
                <TableRow 
                  key={item.rowKey}
                  className="hover:bg-orange-50/50 dark:hover:bg-orange-950/10 transition-colors bg-orange-50/30 dark:bg-orange-950/10"
                >
                  <TableCell className="py-3 px-6 font-inter font-medium text-foreground whitespace-nowrap">
                    {item.building}
                  </TableCell>
                  {selectedYears.map(year => (
                    <TableCell key={year} className="text-center py-3 px-6">
                      <span className="font-inter text-sm font-medium text-foreground">
                        {formatNumber(item.yearData[year] || 0)}
                      </span>
                    </TableCell>
                  ))}
                  {selectedYears.length > 1 && item.differences.map((diff, index) => (
                    <>
                      <TableCell key={`diff-percent-${index}`} className="text-center py-3 px-6">
                        <div className="flex items-center justify-center gap-1">
                          <TrendIndicator 
                            type={getTrendType(diff.numeric)} 
                            className={getTrendColor(diff.numeric)}
                          />
                          <span className="font-inter text-sm font-medium text-orange-600 dark:text-orange-400">
                            {diff.percentage === undefined ? 'N/A' : formatPercentage(diff.percentage)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell key={`diff-kwh-${index}`} className="text-center py-3 px-6">
                        <div className="flex items-center justify-center gap-1">
                          <TrendIndicator 
                            type={getTrendType(diff.numeric)} 
                            className={getTrendColor(diff.numeric)}
                          />
                          <span className="font-inter text-sm font-medium text-orange-600 dark:text-orange-400">
                            {diff.numeric > 0 ? '+' : diff.numeric < 0 ? '-' : ''}{formatNumber(Math.abs(diff.numeric))}
                          </span>
                        </div>
                      </TableCell>
                    </>
                  ))}
                </TableRow>
              ))}
            </>
          )}
          
          {/* Total Row */}
          {finalTotalRowData && (
            <TableRow className="border-t-2 bg-muted/30 font-semibold">
              <TableCell className="py-3 px-6 font-inter font-bold text-foreground">
                TOTAL{filterAnomalies && anomalyData.length > 0 ? ' (Anomalies excluded)' : ''}
              </TableCell>
              {finalTotalRowData.yearTotals.map(({ year, total }: any) => (
                <TableCell key={`total-${year}`} className="text-center py-3 px-6">
                  <span className="font-inter text-sm font-bold text-foreground">
                    {formatNumber(total)}
                  </span>
                </TableCell>
              ))}
              {selectedYears.length > 1 && finalTotalRowData.differenceTotals.map((diff: any) => (
                <>
                  <TableCell key={`total-diff-percent-${diff.index}`} className="text-center py-3 px-6">
                    <div className="flex items-center justify-center gap-1">
                      <TrendIndicator 
                        type={getTrendType(diff.totalDiff)} 
                        className={getTrendColor(diff.totalDiff)}
                      />
                      <span className="font-inter text-sm font-bold text-foreground">
                        {formatPercentage(diff.totalPercentage)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell key={`total-diff-kwh-${diff.index}`} className="text-center py-3 px-6">
                    <div className="flex items-center justify-center gap-1">
                      <TrendIndicator 
                        type={getTrendType(diff.totalDiff)} 
                        className={getTrendColor(diff.totalDiff)}
                      />
                      <span className="font-inter text-sm font-bold text-foreground">
                        {diff.totalDiff > 0 ? '+' : diff.totalDiff < 0 ? '-' : ''}{formatNumber(Math.abs(diff.totalDiff))}
                      </span>
                    </div>
                  </TableCell>
                </>
              ))}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
