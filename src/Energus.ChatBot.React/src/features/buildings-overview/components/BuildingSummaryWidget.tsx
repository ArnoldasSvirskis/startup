import { Input } from '@/components/ui/input';
import { DynamicPivotTable } from '@/components/dynamic-pivot-table';
import { PivotFieldSelector } from '@/components/pivot-field-selector';
import { PivotConfigSelector } from '@/components/pivot-config-selector';
import { BuildingOverviewData } from '@/hooks/useBuildingOverviewDataQuery';
import { TooltipProvider } from '@/components/ui/tooltip';
import { LoadingSpinner } from '@/core/components/LoadingSpinner';
import { SPACING, HEIGHTS } from '@/design-system/tokens';
import { cn } from '@/lib/utils';

interface TemplateConfig {
  id: string;
  name: string;
  selectedFields: string[];
}

interface BuildingSummaryWidgetProps {
  buildings: string[];
  selectedFields: string[];
  onFieldsChange: (fields: string[]) => void;
  selectedYear: string;
  buildingSearch: string;
  onSearchChange: (search: string) => void;
  buildingData?: BuildingOverviewData[];
  isLoading?: boolean;
  templates: Record<string, TemplateConfig>;
  currentTemplateId: string | null;
  onTemplateSelect: (templateId: string) => void;
  onTemplateReset: (templateId: string) => void;
}

export function BuildingSummaryWidget({
  buildings,
  selectedFields,
  onFieldsChange,
  selectedYear,
  buildingSearch,
  onSearchChange,
  buildingData,
  isLoading,
  templates,
  currentTemplateId,
  onTemplateSelect,
  onTemplateReset,
}: BuildingSummaryWidgetProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner text="Loading building data..." />
      </div>
    );
  }
  return (
    <TooltipProvider>
      <div className="w-full">
        <div className={cn(
          'flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6',
          SPACING.inline,
          'sm:gap-4'
        )}>
          <Input
            type="text"
            placeholder="Search buildings..."
            value={buildingSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            className={cn('w-full sm:max-w-sm', HEIGHTS.input)}
          />
          <div className={cn('flex items-center flex-wrap', SPACING.inline)}>
            <PivotConfigSelector 
              templates={templates}
              currentTemplateId={currentTemplateId}
              onTemplateSelect={onTemplateSelect}
              onTemplateReset={onTemplateReset}
            />
            <PivotFieldSelector
              selectedFields={selectedFields}
              onFieldsChange={onFieldsChange}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <DynamicPivotTable
            buildings={buildings.filter(building => 
              building.toLowerCase().includes(buildingSearch.toLowerCase())
            )}
            selectedFields={selectedFields}
            context={{ 
              selectedYear, 
              buildingData: Array.isArray(buildingData) ? buildingData : [] 
            }}
          />
        </div>
      </div>
    </TooltipProvider>
  );
}