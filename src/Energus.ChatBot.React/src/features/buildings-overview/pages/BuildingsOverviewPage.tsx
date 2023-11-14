import { useState, useEffect } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, LineChart, BarChart3, Thermometer, Grid3x3 } from 'lucide-react';
import { ENERGY_CATEGORY_CONFIG } from '@/types/energy-category';
import { useEnergyCategory } from '../hooks/useEnergyCategory';
import { getEnergyFunctionalType, shouldShowDataTypeToggle, getEnergyLabel, getEnergyCategoryLabel } from '../utils/energyApiConfig';
import { DEFAULT_CONFIGS } from '@/config/pivot-fields';
import { useSorting } from '@/core/hooks/useSorting';
import { useBuildingData } from '../hooks/useBuildingData';
import { useMonthlyConsumptionPerM2 } from '../hooks/useMonthlyConsumptionPerM2';
import { useConsumptionPerDegreeDays } from '../hooks/useConsumptionPerDegreeDays';
import { useMonthlyConsumptionQuery } from '@/hooks/useMonthlyConsumptionQuery';
import { useActualYearOverYearDeltas, useActualYearOverYearKwhDeltas } from '../hooks/useActualYoYDeltas';
import { useMultiYearPortfolioData } from '../hooks/usePortfolioData';
import { usePortfolioDataWithDegreeDays } from '../hooks/usePortfolioDataWithDegreeDays';
import { useHeatmapData } from '../hooks/useHeatmapData';
import { DegreeDaysType } from '../types';
import { useAllYearsData } from '../hooks/useAllYearsData';
import { useAvailableMonths } from '../hooks/useAvailableMonths';
import { useMaxHeatmapValue } from '../hooks/useMaxHeatmapValue';
import { useAllYearsDeltas } from '../hooks/useAllYearsDeltas';
import { useBuildingsSorting } from '../hooks/useBuildingsSorting';
import { BuildingSummaryWidget } from '../components/BuildingSummaryWidget';
import { PortfolioConsumptionChart } from '../components/PortfolioConsumptionChart';
import { ConsumptionPerM2Widget } from '../components/ConsumptionPerM2Widget';
import { ConsumptionPerDDWidget } from '../components/ConsumptionPerDDWidget';
import { HeatmapTable } from '../components/HeatmapTable';
import { YoYComparisonTable } from '../components/YoYComparisonTable';
import { BackToTopButton } from '../components/BackToTopButton';
import { EnergyDataTypeToggle } from '../components/EnergyDataTypeToggle';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { useBuildingOverviewDataQuery } from '@/hooks/useBuildingOverviewDataQuery';
import { usePivotTemplates } from '@/hooks/usePivotTemplates';
import { useEnergyPowerImportedQuery } from '@/hooks/useEnergyPowerImportedQuery';
import { EnergyDataType } from '@/types/energy-api';
import { LoadingSpinner } from '@/core/components/LoadingSpinner';
import { useCollapsibleSections } from '../hooks/useCollapsibleSections';
import { EnergyCategoryToggle } from '../components/EnergyCategoryToggle';

export default function BuildingsOverviewPage() {
  const currentYear = new Date().getFullYear().toString();
  const [selectedYear, setSelectedYear] = useState<string>(currentYear);
  const [selectedPortfolioYears, setSelectedPortfolioYears] = useState<string[]>(["2024", "2025"]);
  const [energyDataType, setEnergyDataType] = useState<EnergyDataType>('full');
  const [portfolioEnergyDataType, setPortfolioEnergyDataType] = useState<EnergyDataType>('full');
  const [selectedPortfolioBuilding, setSelectedPortfolioBuilding] = useState<string | null>(null);
  const [degreeDaysType, setDegreeDaysType] = useState<DegreeDaysType>('heating');
  
  // Energy category management with localStorage persistence
  const { energyCategory, setEnergyCategory, isHeatingEnergy } = useEnergyCategory();
  const energyFunctionalType = getEnergyFunctionalType(energyCategory);
  const showDataTypeToggle = shouldShowDataTypeToggle(energyCategory);
  const energyLabel = getEnergyLabel(energyCategory);
  const categoryLabel = getEnergyCategoryLabel(energyCategory);
  
  // For heating energy, force 'full' data type (no working/non-working hours split)
  const effectiveEnergyDataType: EnergyDataType = isHeatingEnergy ? 'full' : energyDataType;
  const effectivePortfolioEnergyDataType: EnergyDataType = isHeatingEnergy ? 'full' : portfolioEnergyDataType;
  
  // Fetch real building data from API
  const { data: buildingOverviewData, isLoading: isLoadingOverview, error: apiError } = useBuildingOverviewDataQuery({
    customerId: 75,
    energyFunctionalType
  });
  
  // Fetch energy power imported data for heatmap (only for electricity)
  const { data: energyPowerData, isLoading: isLoadingEnergyData, error: energyError } = useEnergyPowerImportedQuery({
    customerId: 75,
    year: parseInt(selectedYear),
    energyFunctionalType,
    enabled: !isHeatingEnergy
  });
  
  // Fetch heating energy data from monthly-energy-data API (only for heating)
  const { data: heatingDataCurrentYear } = useMonthlyConsumptionQuery({
    customerId: 75,
    from: `${selectedYear}-01-01`,
    to: `${selectedYear}-12-31`,
    energyFunctionalType,
    enabled: isHeatingEnergy
  });

  // Data fetching and processing
  const yearData = useBuildingData(selectedYear);
  
  const { availableYears, buildings } = yearData;

  // Fetch energy data for all available years (for yearly aggregation)
  // For electricity: use full-year-monthly-energy-data API
  const { data: energyPowerData2023 } = useEnergyPowerImportedQuery({
    customerId: 75,
    year: 2023,
    energyFunctionalType,
    enabled: !isHeatingEnergy
  });

  const { data: energyPowerData2024 } = useEnergyPowerImportedQuery({
    customerId: 75,
    year: 2024,
    energyFunctionalType,
    enabled: !isHeatingEnergy
  });

  const { data: energyPowerData2025 } = useEnergyPowerImportedQuery({
    customerId: 75,
    year: 2025,
    energyFunctionalType,
    enabled: !isHeatingEnergy
  });
  
  // For heating: use monthly-energy-data API
  const { data: heatingData2023 } = useMonthlyConsumptionQuery({
    customerId: 75,
    from: '2023-01-01',
    to: '2023-12-31',
    energyFunctionalType,
    enabled: isHeatingEnergy
  });

  const { data: heatingData2024 } = useMonthlyConsumptionQuery({
    customerId: 75,
    from: '2024-01-01',
    to: '2024-12-31',
    energyFunctionalType,
    enabled: isHeatingEnergy
  });

  const { data: heatingData2025 } = useMonthlyConsumptionQuery({
    customerId: 75,
    from: '2025-01-01',
    to: '2025-12-31',
    energyFunctionalType,
    enabled: isHeatingEnergy
  });

  // Transform energy data using custom hooks
  const heatmapData = useHeatmapData({
    energyPowerData: isHeatingEnergy ? heatingDataCurrentYear : energyPowerData,
    energyDataType: effectiveEnergyDataType,
    fallbackData: {
      filteredData: yearData.filteredData,
      buildingSummaries: yearData.buildingSummaries
    },
    isHeatingEnergy: isHeatingEnergy
  });

  const allYearsData = useAllYearsData({
    energyPowerData2023: isHeatingEnergy ? heatingData2023 : energyPowerData2023,
    energyPowerData2024: isHeatingEnergy ? heatingData2024 : energyPowerData2024,
    energyPowerData2025: isHeatingEnergy ? heatingData2025 : energyPowerData2025,
    availableYears,
    energyDataType: effectiveEnergyDataType,
    isHeatingEnergy: isHeatingEnergy
  });

  const availableMonthsForHeatmap = useAvailableMonths(heatmapData.filteredData);
  const maxValueForHeatmap = useMaxHeatmapValue(heatmapData.filteredData, yearData.maxValue);

  // Set the newest year as default on mount
  useEffect(() => {
    if (availableYears.length > 0) {
      const newestYear = availableYears[availableYears.length - 1];
      setSelectedYear(newestYear);
      
      // Set portfolio years to show current and previous year by default
      const currentYearInt = parseInt(newestYear);
      const previousYear = (currentYearInt - 1).toString();
      
      // Check if previous year exists in available years
      if (availableYears.includes(previousYear)) {
        setSelectedPortfolioYears([previousYear, newestYear]);
      } else {
        setSelectedPortfolioYears([newestYear]);
      }
    }
  }, [availableYears.length]);

  // Extract building names from API data, fallback to mock data
  const buildingNames = buildingOverviewData && Array.isArray(buildingOverviewData)
    ? buildingOverviewData.map(b => b.objectName)
    : buildings;

  // Create building options for portfolio chart selector
  const buildingOptions = buildingOverviewData && Array.isArray(buildingOverviewData)
    ? buildingOverviewData.map(b => ({ id: b.objectId.toString(), name: b.objectName }))
    : buildings.map(name => ({ id: name, name }));

  // Template management with persistence
  const {
    templates,
    currentTemplateId,
    updateTemplateFields,
    resetTemplate,
    selectTemplate,
  } = usePivotTemplates();

  // UI State
  const currentMonth = new Date().getMonth(); // getMonth() returns 0-11 (0=January, 11=December)
  const [isDeltaPercentage, setIsDeltaPercentage] = useState(true);
  const [buildingSearch, setBuildingSearch] = useState("");
  const [selectedMonthForM2, setSelectedMonthForM2] = useState(currentMonth);
  const [selectedMonthForDD, setSelectedMonthForDD] = useState(currentMonth);
  const [heatmapViewType, setHeatmapViewType] = useState<'consumption' | 'yoy'>('consumption');
  // Initialize selectedFields based on the persisted template
  const [selectedFields, setSelectedFields] = useState<string[]>(() => {
    const initialTemplateId = currentTemplateId || 'summary';
    return templates[initialTemplateId]?.selectedFields || DEFAULT_CONFIGS.summary.selectedFields;
  });

  // Handle template selection
  const handleTemplateSelect = (templateId: string) => {
    const fields = selectTemplate(templateId);
    setSelectedFields(fields);
  };

  // Handle field changes and update current template
  const handleFieldsChange = (fields: string[]) => {
    setSelectedFields(fields);
    // If a template is selected, update it with the new fields
    if (currentTemplateId) {
      updateTemplateFields(currentTemplateId, fields);
    }
  };

  // Handle template reset
  const handleTemplateReset = (templateId: string) => {
    resetTemplate(templateId);
    // If resetting the current template, update the fields to the default
    if (currentTemplateId === templateId && DEFAULT_CONFIGS[templateId]) {
      setSelectedFields(DEFAULT_CONFIGS[templateId].selectedFields);
    }
  };

  // Sorting
  const { sortConfig, handleSort, getSortDirection } = useSorting();

  // Consumption metrics
  const { consumptionPerM2, maxPerM2, consumptionPerM2Previous, availableMonths: availableMonthsM2, isLoading: isLoadingM2, error: errorM2 } = useMonthlyConsumptionPerM2({
    customerId: 75,
    year: parseInt(selectedYear),
    selectedMonth: selectedMonthForM2,
    energyFunctionalType
  });

  const { consumptionPerDD, maxPerDD, consumptionPerDDPrevious, availableMonths: availableMonthsDD, isLoading: isLoadingDD, error: errorDD } = useConsumptionPerDegreeDays({
    customerId: 75,
    year: parseInt(selectedYear),
    selectedMonth: selectedMonthForDD,
    energyFunctionalType
  });

  // Ensure a valid default month is selected based on available data from API
  useEffect(() => {
    // Use API months if available, fallback to yearData
    const apiMonths = availableMonthsM2 && availableMonthsM2.length > 0 ? availableMonthsM2 : (yearData.availableMonths || []);
    const months = apiMonths.map(m => m.index);
    if (months.length === 0) return;
    
    // Default to last completed month (if current month is in the list, prefer the previous one)
    const now = new Date();
    const currentMonthIndex = now.getMonth(); // 0-11
    const lastAvailableMonth = months[months.length - 1];
    
    // If the last available month is the current month and there are other months, use the previous one
    let defaultMonth = lastAvailableMonth;
    if (lastAvailableMonth === currentMonthIndex && months.length > 1) {
      defaultMonth = months[months.length - 2]; // Use previous month (last completed)
    }
    
    setSelectedMonthForM2(defaultMonth);
    setSelectedMonthForDD(defaultMonth);
  }, [selectedYear, availableMonthsM2, yearData.availableMonths]);

  // Get buildings list from heatmap data or fallback to yearData
  const buildingsList = Object.keys(heatmapData.filteredData).length > 0 
    ? Object.keys(heatmapData.filteredData)
    : yearData.buildings;

  // Actual YoY deltas for YoY comparison table
  const { deltas: actualYoYPercentDeltas, isLoading: isLoadingYoYPercent } = useActualYearOverYearDeltas(
    heatmapData.filteredData,
    buildingsList,
    selectedYear,
    availableMonthsForHeatmap.length > 0 ? availableMonthsForHeatmap : yearData.availableMonths,
    effectiveEnergyDataType,
    energyFunctionalType
  );

  const { deltas: actualYoYKwhDeltas, isLoading: isLoadingYoYKwh } = useActualYearOverYearKwhDeltas(
    heatmapData.filteredData,
    buildingsList,
    selectedYear,
    availableMonthsForHeatmap.length > 0 ? availableMonthsForHeatmap : yearData.availableMonths,
    effectiveEnergyDataType,
    energyFunctionalType
  );

  // Compute YoY deltas for all years using custom hook
  const allYearsDeltas = useAllYearsDeltas({
    allYearsData,
    availableYears,
    availableMonths: availableMonthsForHeatmap.length > 0 ? availableMonthsForHeatmap : yearData.availableMonths
  });

  // Portfolio data with degree days using monthly-consumption API
  const { dataByYear: portfolioDataByYear, isLoading: isLoadingPortfolio } = usePortfolioDataWithDegreeDays(
    75, 
    selectedPortfolioYears, 
    portfolioEnergyDataType,
    selectedPortfolioBuilding,
    energyFunctionalType
  );

  // Sorted buildings using custom hook
  const sortedBuildings = useBuildingsSorting({
    buildingsList,
    sortConfig,
    heatmapData,
    allYearsData,
    availableYears
  });

  // Collapsible sections state
  const { toggleSection, isCollapsed } = useCollapsibleSections();

  return (
    <TooltipProvider>
      <BackToTopButton />
      {/* Page content */}
      <div className="w-full max-w-full space-y-4 sm:space-y-6">
        {/* Energy Category Toggle */}
        <div className="flex justify-center">
          <EnergyCategoryToggle
            selectedCategory={energyCategory}
            onCategoryChange={setEnergyCategory}
          />
        </div>
        {(apiError || energyError) && (
          <div className="bg-destructive/10 border-[1.5px] border-destructive rounded-lg p-4 mb-4">
            <p className="text-destructive text-sm">
              {apiError && "Failed to load building data from API. "}
              {energyError && "Failed to load energy consumption data. "}
              Using fallback data where available.
            </p>
          </div>
        )}

        <div id="summary">
        <CollapsibleSection
          id="summary"
          title="Building Summary"
          icon={Table}
          isOpen={!isCollapsed('summary')}
          onToggle={() => toggleSection('summary')}
        >
            <BuildingSummaryWidget
              buildings={buildingNames}
              selectedFields={selectedFields}
              onFieldsChange={handleFieldsChange}
              selectedYear={selectedYear}
              buildingSearch={buildingSearch}
              onSearchChange={setBuildingSearch}
              buildingData={buildingOverviewData}
              isLoading={isLoadingOverview}
              templates={templates}
              currentTemplateId={currentTemplateId}
              onTemplateSelect={handleTemplateSelect}
              onTemplateReset={handleTemplateReset}
            />
          </CollapsibleSection>
        </div>

        <div id="portfolio">
        <CollapsibleSection
          id="portfolio"
          title={`Portfolio ${ENERGY_CATEGORY_CONFIG[energyCategory].label} Consumption`}
          icon={LineChart}
          isOpen={!isCollapsed('portfolio')}
          onToggle={() => toggleSection('portfolio')}
        >
            <PortfolioConsumptionChart
              dataByYear={portfolioDataByYear}
              selectedYears={selectedPortfolioYears}
              availableYears={availableYears}
              onYearsChange={setSelectedPortfolioYears}
              isLoading={isLoadingPortfolio}
              energyDataType={effectivePortfolioEnergyDataType}
              onEnergyDataTypeChange={setPortfolioEnergyDataType}
              buildings={buildingOptions}
              selectedBuilding={selectedPortfolioBuilding}
              onBuildingChange={setSelectedPortfolioBuilding}
              degreeDaysType={degreeDaysType}
              onDegreeDaysTypeChange={setDegreeDaysType}
              showDataTypeToggle={showDataTypeToggle}
              energyLabel={energyLabel}
            />
          </CollapsibleSection>
        </div>

        <div id="per-m2">
          <CollapsibleSection
            id="per-m2"
            title={`${categoryLabel} Consumption per m²`}
            icon={BarChart3}
            isOpen={!isCollapsed('per-m2')}
            onToggle={() => toggleSection('per-m2')}
          >
            <ConsumptionPerM2Widget
              consumptionPerM2={consumptionPerM2}
              consumptionPerM2Previous={consumptionPerM2Previous}
              maxPerM2={maxPerM2}
              selectedMonth={selectedMonthForM2}
              onMonthChange={setSelectedMonthForM2}
              availableMonths={availableMonthsM2.length > 0 ? availableMonthsM2 : yearData.availableMonths}
              selectedYear={selectedYear}
              availableYears={availableYears}
              onYearChange={setSelectedYear}
              energyCategory={energyCategory}
              isLoading={isLoadingM2}
              error={errorM2}
            />
          </CollapsibleSection>
        </div>

        <div id="per-dd">
          <CollapsibleSection
            id="per-dd"
            title={`${categoryLabel} Consumption per Degree Days`}
            icon={Thermometer}
            isOpen={!isCollapsed('per-dd')}
            onToggle={() => toggleSection('per-dd')}
          >
            <ConsumptionPerDDWidget
              consumptionPerDD={consumptionPerDD}
              consumptionPerDDPrevious={consumptionPerDDPrevious}
              maxPerDD={maxPerDD}
              selectedMonth={selectedMonthForDD}
              onMonthChange={setSelectedMonthForDD}
              availableMonths={availableMonthsDD.length > 0 ? availableMonthsDD : yearData.availableMonths}
              selectedYear={selectedYear}
              availableYears={availableYears}
              onYearChange={setSelectedYear}
              energyCategory={energyCategory}
              isLoading={isLoadingDD}
              error={errorDD}
            />
          </CollapsibleSection>
        </div>

        <div id="heatmap">
        <CollapsibleSection
          id="heatmap"
          title="Heatmap & Year-over-Year Analysis"
          icon={Grid3x3}
          isOpen={!isCollapsed('heatmap')}
          onToggle={() => toggleSection('heatmap')}
        >
            {isLoadingEnergyData ? (
              <div className="flex items-center justify-center py-12 bg-card rounded-lg border-[1.5px]">
                <LoadingSpinner text="Loading energy consumption data..." />
              </div>
            ) : (
              <>
                {heatmapViewType === 'consumption' ? (
                  <HeatmapTable
                    filteredData={heatmapData.filteredData}
                    buildingSummaries={heatmapData.buildingSummaries}
                    sortedBuildings={sortedBuildings}
                    availableMonths={availableMonthsForHeatmap.length > 0 ? availableMonthsForHeatmap : yearData.availableMonths}
                    availableYears={availableYears}
                    selectedYear={selectedYear}
                    maxValue={maxValueForHeatmap}
                    onYearChange={setSelectedYear}
                    onSort={handleSort}
                    getSortDirection={getSortDirection}
                    allYearsData={allYearsData}
                    energyDataType={effectiveEnergyDataType}
                    onEnergyDataTypeChange={setEnergyDataType}
                    heatmapViewType={heatmapViewType}
                    onHeatmapViewTypeChange={setHeatmapViewType}
                    showDataTypeToggle={showDataTypeToggle}
                  />
                ) : (
                  isLoadingYoYPercent || isLoadingYoYKwh ? (
                    <div className="flex items-center justify-center py-12 bg-card rounded-lg border-[1.5px]">
                      <LoadingSpinner text="Loading year-over-year comparison data..." />
                    </div>
                  ) : (
                    <YoYComparisonTable
                      sortedBuildings={sortedBuildings}
                      availableMonths={availableMonthsForHeatmap.length > 0 ? availableMonthsForHeatmap : yearData.availableMonths}
                      availableYears={availableYears}
                      selectedYear={selectedYear}
                      yearOverYearDeltas={actualYoYPercentDeltas}
                      yearOverYearKwhDeltas={actualYoYKwhDeltas}
                      isDeltaPercentage={isDeltaPercentage}
                      onYearChange={setSelectedYear}
                      onToggleDeltaType={() => setIsDeltaPercentage(!isDeltaPercentage)}
                      onSort={handleSort}
                      getSortDirection={getSortDirection}
                      allYearsDeltas={allYearsDeltas}
                      energyDataType={effectiveEnergyDataType}
                      onEnergyDataTypeChange={setEnergyDataType}
                      heatmapViewType={heatmapViewType}
                      onHeatmapViewTypeChange={setHeatmapViewType}
                      showDataTypeToggle={showDataTypeToggle}
                    />
                  )
                )}
              </>
            )}
          </CollapsibleSection>
        </div>
      </div>
    </TooltipProvider>
  );
}
