import { useMemo } from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { PIVOT_FIELDS } from "@/config/pivot-fields";
import { useSorting } from "@/core/hooks/useSorting";
import { SortIcon } from "@/core/components/SortIcon";
import { TrendIndicator } from "@/core/components/TrendIndicator";
import { TrendType } from "@/core/types/common";

interface DynamicPivotTableProps {
  buildings: string[];
  selectedFields: string[];
  context: any; // Additional context data (e.g., selectedYear)
}

export function DynamicPivotTable({ buildings, selectedFields, context }: DynamicPivotTableProps) {
  const { sortConfig, handleSort, getSortDirection } = useSorting();

  // Calculate table data
  const tableData = useMemo(() => {
    return buildings.map(building => {
      const row: Record<string, any> = { building };
      
      selectedFields.forEach(fieldId => {
        const field = PIVOT_FIELDS[fieldId];
        if (field) {
          const value = field.getValue(building, context);
          row[fieldId] = value;
        }
      });
      
      return row;
    });
  }, [buildings, selectedFields, context]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortConfig) return tableData;

    return [...tableData].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      // Handle null/undefined
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      // String comparison
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortConfig.direction === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      // Number comparison
      const numA = typeof aValue === 'number' ? aValue : 0;
      const numB = typeof bValue === 'number' ? bValue : 0;
      
      return sortConfig.direction === 'asc'
        ? numA - numB
        : numB - numA;
    });
  }, [tableData, sortConfig]);

  // Helper to get trend type from value
  const getTrendType = (value: number): TrendType => {
    if (value > 0) return 'up';
    if (value < 0) return 'down';
    return 'flat';
  };

  // Helper to get color class for YoY changes
  const getYoYColorClass = (value: number): string => {
    if (value > 5) return 'text-red-600 dark:text-red-400';
    if (value < -5) return 'text-green-600 dark:text-green-400';
    return 'text-muted-foreground';
  };

  return (
    <div className="w-full border border-border rounded-lg overflow-hidden">
      <div className="max-h-[calc(100vh-200px)] overflow-auto relative">
        <table className="w-full caption-bottom text-sm border-separate border-spacing-0">
          <thead className="sticky top-0 z-30 bg-primary border-b border-border">
            <tr>
              {selectedFields.map((fieldId, index) => {
                const field = PIVOT_FIELDS[fieldId];
                if (!field) return null;

                const isBuilding = fieldId === 'building';
                const dividerClass = index > 0 ? 'border-l border-primary-foreground/40' : '';
                
                return (
                  <th 
                    key={fieldId}
                    className={`font-poppins font-medium min-w-[100px] py-3 text-primary-foreground px-3 ${
                      isBuilding ? 'sticky left-0 z-40 bg-primary' : 'text-center'
                    } ${dividerClass}`}
                  >
                  <div className={`flex items-center gap-1 ${
                    isBuilding ? 'justify-start' : 'justify-center'
                  }`}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 hover:bg-transparent font-medium text-primary-foreground hover:text-primary-foreground"
                      onClick={() => handleSort(fieldId)}
                    >
                      <span className="flex items-center gap-1">
                        {field.label}
                        <SortIcon direction={getSortDirection(fieldId)} />
                      </span>
                    </Button>
                    {field.description && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-3.5 w-3.5 text-primary-foreground/80 cursor-default" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="text-xs max-w-xs">{field.description}</p>
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedData.map((row, rowIndex) => (
            <tr 
              key={row.building} 
              className={`border-b transition-all duration-200 ${
                rowIndex % 2 === 0 ? 'bg-muted/50' : 'bg-card'
              } hover:bg-primary/20 hover:shadow-sm`}
            >
              {selectedFields.map((fieldId, colIndex) => {
                const field = PIVOT_FIELDS[fieldId];
                if (!field) return null;

                const value = row[fieldId];
                const displayValue = field.format 
                  ? field.format(value) 
                  : value?.toString() || '-';

                const isBuilding = fieldId === 'building';
                const isYoYChange = fieldId === 'yearOverYearChange';
                const dividerClass = colIndex > 0 ? 'border-l border-border' : '';
                
                // Get styling for YoY changes
                let contentComponent = displayValue;
                let textColor = '';
                
                if (isYoYChange && typeof value === 'number') {
                  textColor = getYoYColorClass(value);
                  const trendType = getTrendType(value);
                  contentComponent = (
                    <span className="inline-flex items-center gap-1 justify-center">
                      <TrendIndicator type={trendType} className={textColor} />
                      <span>{displayValue}</span>
                    </span>
                  );
                }

                return (
                  <td 
                    key={fieldId}
                    className={`font-inter py-3 px-3 ${
                      isBuilding 
                        ? 'text-foreground font-medium sticky left-0 z-10 bg-muted/30 backdrop-blur-sm' 
                        : 'text-center'
                    } ${textColor} ${dividerClass}`}
                  >
                    {contentComponent}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
