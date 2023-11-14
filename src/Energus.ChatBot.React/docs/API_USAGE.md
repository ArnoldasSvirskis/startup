# Energy Power Imported API Usage

## API Endpoint
`GET /v1/object/energy-power-imported-data`

### Parameters
- `customerId`: number (required)
- `year`: number (required)

### Response Schema
```typescript
{
  fullMonthlyEnergyPowerImportedData: [
    {
      objectId: string;
      objectName: string;
      objectAnalyticsDataList: [
        {
          date: string; // ISO 8601 date string (e.g., "2025-01-01T00:00:00")
          aggregation: string; // "1mo" for monthly aggregation
          consumption: {
            totalKwh: number;
          };
          degreeDays: {
            heatingDegreeDays: number;
            coolingDegreeDays: number;
            totalDegreeDays: number;
          } | null;
          efficiency: {
            kwhPerSquareMeter: number;
            kwhPerHeatingDegreeDay: number;
            kwhPerCoolingDegreeDay: number;
            kwhPerTotalDegreeDays: number;
          } | null;
        }
      ]
    }
  ],
  workingHoursMonthlyEnergyPowerImportedData: [...],
  nonWorkingHoursMonthlyEnergyPowerImportedData: [...]
}
```

## Usage Locations

### 1. **Heatmap Table** 
**File:** `src/features/buildings-overview/pages/BuildingsOverviewPage.tsx`
- **Purpose:** Display monthly energy consumption in a heatmap view
- **Data Type Toggle:** Supports full/working/non-working hours data
- **Hook Used:** `useEnergyPowerImportedQuery`
- **Transformation:** `transformEnergyDataForHeatmap` converts API data to heatmap format
- **Key Features:**
  - Year selection dropdown
  - Monthly consumption visualization
  - Building comparison
  - Percentage change indicators

### 2. **Building Map**
**File:** `src/features/building-map/hooks/useEnergyDataForMap.ts`
- **Purpose:** Display building locations with consumption-based marker sizing
- **Hook Used:** `useEnergyPowerImportedQuery` → `useEnergyDataForMap`
- **Data Processing:** Aggregates total yearly consumption per building
- **Visualization:** Mapbox map with sized markers based on consumption

### 3. **Year-over-Year Comparisons**
**File:** `src/features/comparisons/hooks/useComparisonEnergyData.ts`
- **Purpose:** Compare energy consumption across multiple years
- **Hook Used:** `useEnergyPowerImportedQuery` (up to 5 concurrent queries)
- **Features:**
  - Multi-year selection (up to 5 years)
  - Month-specific comparisons
  - Building-level data comparison
  - Data type filtering (full/working/non-working hours)

## Data Transformation

### Date Parsing
The API returns dates as ISO 8601 strings. JavaScript Date objects are used for parsing:
```typescript
// API: date = "2025-01-01T00:00:00"
const date = new Date(dataPoint.date);
const year = date.getFullYear();
const month = date.getMonth(); // JavaScript: 0-11 (0 = January)
```

### Energy Consumption Access
The API nests totalKwh within the consumption object:
```typescript
// Access energy consumption
const totalKwh = dataPoint.consumption.totalKwh;
```

This transformation is handled in:
- `transformEnergyDataForHeatmap` (for heatmap table)
- `useEnergyDataForMap` (for building map)
- `useComparisonEnergyData` (for comparisons)
- `useMultiYearPortfolioData` (for portfolio charts)

## Notes
- All features now use calendar months (no custom accounting periods)
- Data is cached for 5 minutes via React Query
- Customer ID is currently hardcoded to 75 in all implementations
