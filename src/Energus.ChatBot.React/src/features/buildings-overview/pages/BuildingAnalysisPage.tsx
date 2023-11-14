import { Card } from "@/components/ui/card";
import { Building2, Calendar, Building, BarChart3 } from "lucide-react";
import { MultiBuildingSelector } from '../components/MultiBuildingSelector';
import { FunctionalTypeSelector } from '../components/FunctionalTypeSelector';
import { DateRangePicker } from '../components/DateRangePicker';
import { BuildingInvestigatorChart } from '../components/BuildingInvestigatorChart';
import { BuildingInvestigatorTable } from '../components/BuildingInvestigatorTable';
import { ViewToggle } from '../components/ViewToggle';
import { useBuildingAnalysis } from '../hooks/useBuildingAnalysis';
import { LoadingSpinner } from '@/core/components/LoadingSpinner';
import { EmptyState } from '@/core/components/EmptyState';
import { useState } from 'react';
import { FilterContainer } from '@/design-system';
import { TYPOGRAPHY, SPACING } from '@/design-system/tokens';

export default function BuildingAnalysisPage() {
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  
  const {
    selectedBuildings,
    setSelectedBuildings,
    selectedTypes,
    toggleType,
    removeFunctionalType,
    dateRange,
    setDateRange,
    availableBuildings,
    chartData,
    seriesInfo,
    isLoadingBuildings,
    isLoadingData,
  } = useBuildingAnalysis();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`flex items-center ${SPACING.inline}`}>
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
          <Building2 className="text-primary" size={20} />
        </div>
        <div>
          <h1 className={TYPOGRAPHY.heading.page}>
            Building Analysis
          </h1>
          <p className={TYPOGRAPHY.body.muted}>
            Compare and analyze up to two buildings side by side
          </p>
        </div>
      </div>

      {/* Building Investigator Controls */}
      <Card className="p-6">
        <div className={SPACING.section}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className={`${TYPOGRAPHY.heading.section} mb-4`}>Building Investigator</h2>
              <p className={`${TYPOGRAPHY.body.small} ${TYPOGRAPHY.body.muted} mb-6`}>
                Select buildings, choose data domains, and analyze trends over time
              </p>
            </div>
            <ViewToggle activeView={viewMode} onViewChange={setViewMode} />
          </div>

          {/* Controls - Modern Block Layout */}
          <div className={`flex flex-col ${SPACING.items}`}>
            {/* Row 1: Date Range */}
            <FilterContainer>
              <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <DateRangePicker
                dateRange={dateRange}
                onSelect={setDateRange}
              />
            </FilterContainer>

            {/* Row 2: Buildings */}
            <FilterContainer>
              <Building className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              {isLoadingBuildings ? (
                <div className={`flex items-center ${SPACING.inline}`}>
                  <LoadingSpinner size="sm" />
                  <span className={`${TYPOGRAPHY.body.small} text-muted-foreground`}>Loading buildings...</span>
                </div>
              ) : (
                <MultiBuildingSelector
                  buildings={availableBuildings}
                  selectedBuildings={selectedBuildings}
                  onSelect={setSelectedBuildings}
                  maxSelection={2}
                />
              )}
            </FilterContainer>

            {/* Row 3: Data Domains */}
            <FilterContainer>
              <BarChart3 className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <FunctionalTypeSelector
                selectedTypes={selectedTypes}
                onToggle={toggleType}
              />
            </FilterContainer>
          </div>
        </div>
      </Card>

      {/* Chart or Table View */}
      {isLoadingData ? (
        <Card className="p-12">
          <div className="flex items-center justify-center">
            <LoadingSpinner />
          </div>
        </Card>
      ) : selectedBuildings.length === 0 || selectedTypes.length === 0 ? (
        <Card className="p-12">
          <EmptyState message="Select date range, building and domain to view data" />
        </Card>
      ) : viewMode === 'chart' ? (
        <BuildingInvestigatorChart
          data={chartData}
          seriesInfo={seriesInfo}
          onRemoveSeries={(key, code) => removeFunctionalType(code)}
        />
      ) : (
        <BuildingInvestigatorTable
          data={chartData}
          seriesInfo={seriesInfo}
        />
      )}
    </div>
  );
}