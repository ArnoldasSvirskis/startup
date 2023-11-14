import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { useSorting } from "@/core/hooks/useSorting";
import { ComparisonTable } from "../components/ComparisonTable";
import { BuildingComparison } from "../types";
import { EnergyDataTypeToggle } from "@/features/buildings-overview/components/EnergyDataTypeToggle";
import { EnergyDataType } from "@/types/energy-api";
import { useComparisonEnergyData } from "../hooks/useComparisonEnergyData";
import { LoadingSpinner } from "@/core/components/LoadingSpinner";

const months = [
  { name: "January", value: "01" },
  { name: "February", value: "02" },
  { name: "March", value: "03" },
  { name: "April", value: "04" },
  { name: "May", value: "05" },
  { name: "June", value: "06" },
  { name: "July", value: "07" },
  { name: "August", value: "08" },
  { name: "September", value: "09" },
  { name: "October", value: "10" },
  { name: "November", value: "11" },
  { name: "December", value: "12" },
];

export default function ComparisonsPage() {
  const [selectedYears, setSelectedYears] = useState<number[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>("01");
  const [yearDropdownOpen, setYearDropdownOpen] = useState(false);
  const [energyDataType, setEnergyDataType] = useState<EnergyDataType>('full');
  const [filterAnomalies, setFilterAnomalies] = useState(false);

  const { sortConfig, handleSort, getSortDirection } = useSorting('building', 'asc');

  // Fetch energy data using custom hook
  const { buildingDataMap, isLoading } = useComparisonEnergyData({
    customerId: 75,
    selectedYears,
    selectedMonth,
    energyDataType
  });

  // Always fetch 'full' data to determine anomalies consistently
  const { buildingDataMap: fullDataMap } = useComparisonEnergyData({
    customerId: 75,
    selectedYears,
    selectedMonth,
    energyDataType: 'full'
  });

  // Get available years
  const availableYears = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear; year >= 2020; year--) {
      years.push(year);
    }
    return years;
  }, []);

  // Get building comparison data from API
  const buildingData = useMemo(() => {
    if (selectedYears.length === 0) return [];
    
    const buildings = Array.from(buildingDataMap.buildingsSet);
    
    const data: BuildingComparison[] = buildings.map((building, index) => {
      const yearData = buildingDataMap.dataMap.get(building) || {};
      
      // Calculate differences between consecutive years (sorted)
      const sortedYears = [...selectedYears].sort((a, b) => a - b);
      const differences: { years: string; numeric: number; percentage: number }[] = [];
      
      for (let i = 1; i < sortedYears.length; i++) {
        const currentYear = sortedYears[i];
        const previousYear = sortedYears[i - 1];
        const currentValue = yearData[currentYear] || 0;
        const previousValue = yearData[previousYear];
        
        // Check if previous year has actual data (distinguish between 0 and no data)
        const hasPreviousData = previousValue !== undefined && previousValue !== null;
        const previousValueOrZero = previousValue || 0;
        
        const numeric = currentValue - previousValueOrZero;
        // If no previous data, set percentage to undefined (will be treated as anomaly)
        const percentage = hasPreviousData 
          ? (previousValueOrZero !== 0 ? (numeric / previousValueOrZero) * 100 : 0)
          : undefined;
        
        differences.push({
          years: `${currentYear} vs ${previousYear}`,
          numeric,
          percentage: percentage as number
        });
      }

      return {
        building,
        id: index,
        rowKey: `${building}-${index}`,
        yearData,
        differences
      };
    });

    // Sort data
    return data.sort((a, b) => {
      if (sortConfig.key === 'building') {
        const result = a.building.localeCompare(b.building);
        return sortConfig.direction === 'asc' ? result : -result;
      } else if (sortConfig.key.startsWith('year-')) {
        const year = parseInt(sortConfig.key.split('-')[1]);
        const result = (a.yearData[year] || 0) - (b.yearData[year] || 0);
        return sortConfig.direction === 'asc' ? result : -result;
      } else if (sortConfig.key.startsWith('diff-')) {
        const diffIndex = parseInt(sortConfig.key.split('-')[1]);
        const aDiff = a.differences[diffIndex]?.numeric || 0;
        const bDiff = b.differences[diffIndex]?.numeric || 0;
        const result = aDiff - bDiff;
        return sortConfig.direction === 'asc' ? result : -result;
      }
      return 0;
    });
  }, [selectedYears, buildingDataMap, sortConfig]);

  // Calculate totals
  const totalRowData = useMemo(() => {
    if (buildingData.length === 0 || selectedYears.length === 0) return null;

    const yearTotals = selectedYears.map(year => {
      const total = buildingData.reduce((sum, item) => sum + (item.yearData[year] || 0), 0);
      return { year, total };
    });

    const differenceTotals = selectedYears.length > 1 && buildingData[0]?.differences 
      ? buildingData[0].differences.map((_, index) => {
          const totalDiff = buildingData.reduce((sum, item) => 
            sum + (item.differences[index]?.numeric || 0), 0);
          const sortedYears = [...selectedYears].sort((a, b) => a - b);
          const currentYear = sortedYears[index + 1];
          const previousYear = sortedYears[index];
          const currentTotal = buildingData.reduce((sum, item) => 
            sum + (item.yearData[currentYear] || 0), 0);
          const previousTotal = buildingData.reduce((sum, item) => 
            sum + (item.yearData[previousYear] || 0), 0);
          const totalPercentage = previousTotal !== 0 
            ? ((currentTotal - previousTotal) / previousTotal) * 100 
            : 0;
          
          return { index, totalDiff, totalPercentage };
        })
      : [];

    return { yearTotals, differenceTotals };
  }, [buildingData, selectedYears]);

  // Determine anomalies based on 'full' (Total) view data
  const anomalyBuildingKeys = useMemo(() => {
    if (!filterAnomalies || selectedYears.length === 0) return new Set<string>();

    const buildings = Array.from(fullDataMap.buildingsSet);
    const anomalies = new Set<string>();

    buildings.forEach((building) => {
      const yearData = fullDataMap.dataMap.get(building) || {};
      
      // Calculate differences for this building
      const sortedYears = [...selectedYears].sort((a, b) => a - b);
      
      for (let i = 1; i < sortedYears.length; i++) {
        const currentYear = sortedYears[i];
        const previousYear = sortedYears[i - 1];
        const currentValue = yearData[currentYear] || 0;
        const previousValue = yearData[previousYear];
        
        // Check if previous year has actual data
        const hasPreviousData = previousValue !== undefined && previousValue !== null;
        const previousValueOrZero = previousValue || 0;
        
        const numeric = currentValue - previousValueOrZero;
        const percentage = hasPreviousData 
          ? (previousValueOrZero !== 0 ? (numeric / previousValueOrZero) * 100 : 0)
          : undefined;
        
        // Treat as anomaly if: no previous data OR percentage >= 50%
        if (!hasPreviousData || (percentage !== undefined && Math.abs(percentage) >= 50)) {
          anomalies.add(building);
          break; // One anomaly is enough to mark the building
        }
      }
    });

    return anomalies;
  }, [filterAnomalies, selectedYears, fullDataMap]);

  const handleYearToggle = (year: number) => {
    setSelectedYears(prev => {
      if (prev.includes(year)) {
        return prev.filter(y => y !== year);
      } else {
        return [...prev, year].sort((a, b) => a - b);
      }
    });
  };

  const getSelectedMonthName = () => {
    return months.find(month => month.value === selectedMonth)?.name || "";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-poppins font-bold text-foreground">Comparisons</h1>
        <p className="text-muted-foreground font-inter mt-2">
          Compare building electricity consumption across different time periods
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-poppins">Filters</CardTitle>
          <CardDescription className="font-inter">
            Select comparison type, year, and month to analyze building performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Comparison Type Filter */}
            <div className="space-y-2">
              <label className="text-sm font-poppins font-medium text-foreground">
                Comparison Type
              </label>
              <Select value="month-over-month" disabled>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="month-over-month">Month over Month Selected Year</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Year Filter */}
            <div className="space-y-2">
              <label className="text-sm font-poppins font-medium text-foreground">
                Years (Select multiple to compare)
              </label>
              <Popover open={yearDropdownOpen} onOpenChange={setYearDropdownOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={yearDropdownOpen}
                    className="w-full justify-between font-inter"
                  >
                    {selectedYears.length === 0
                      ? "Select years..."
                      : selectedYears.length === 1
                      ? selectedYears[0].toString()
                      : `${selectedYears.length} years selected`}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <div className="max-h-60 overflow-y-auto p-1">
                    {availableYears.map((year) => (
                      <div
                        key={year}
                        className="flex items-center space-x-2 px-3 py-2 hover:bg-muted rounded-sm cursor-pointer"
                        onClick={() => handleYearToggle(year)}
                      >
                        <Checkbox
                          checked={selectedYears.includes(year)}
                          onChange={() => {}} // Handled by onClick above
                        />
                        <span className="font-inter text-sm">{year}</span>
                        {selectedYears.includes(year) && (
                          <Check className="ml-auto h-4 w-4" />
                        )}
                      </div>
                    ))}
                  </div>
                  {selectedYears.length > 0 && (
                    <div className="border-t p-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedYears([])}
                        className="w-full font-inter text-xs"
                      >
                        Clear all selections
                      </Button>
                    </div>
                  )}
                </PopoverContent>
              </Popover>
              <p className="text-xs text-muted-foreground font-inter">
                Selected: {selectedYears.length > 0 ? selectedYears.join(', ') : 'None'}
              </p>
            </div>

            {/* Month Filter */}
            <div className="space-y-2">
              <label className="text-sm font-poppins font-medium text-foreground">
                Month
              </label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map(month => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl font-poppins">
                Building Consumption Comparison - {getSelectedMonthName()}
              </CardTitle>
              <CardDescription className="font-inter">
                Comparing {selectedYears.join(' vs ')} for {getSelectedMonthName()} ({buildingData.length} buildings)
              </CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Checkbox 
                  id="filter-anomalies"
                  checked={filterAnomalies}
                  onCheckedChange={(checked) => setFilterAnomalies(checked === true)}
                />
                <label 
                  htmlFor="filter-anomalies" 
                  className="text-sm font-inter font-medium cursor-pointer"
                >
                  Filter anomalies (≥50% or no previous data)
                </label>
              </div>
              <EnergyDataTypeToggle 
                selectedType={energyDataType}
                onTypeChange={setEnergyDataType}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {selectedYears.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground font-inter">
              Please select at least one year to compare
            </div>
          ) : isLoading ? (
            <div className="text-center py-8">
              <LoadingSpinner text="Loading energy consumption data..." />
            </div>
          ) : (
            <ComparisonTable
              buildingData={buildingData}
              selectedYears={selectedYears}
              monthName={getSelectedMonthName()}
              totalRowData={totalRowData}
              onSort={handleSort}
              getSortDirection={getSortDirection}
              filterAnomalies={filterAnomalies}
              anomalyBuildingKeys={anomalyBuildingKeys}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
