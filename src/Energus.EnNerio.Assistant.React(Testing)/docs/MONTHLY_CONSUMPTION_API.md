# Monthly Consumption API Usage

## API Endpoint
`GET /v1/object/monthly-consumption`

### Parameters
- `CustomerId`: number (required)
- `From`: string (required) - ISO date format (e.g., "2024-01-01")
- `To`: string (required) - ISO date format (e.g., "2024-12-31")

### Response Schema
```typescript
[
  {
    objectId: number;
    objectName: string;
    totalArea: number; // in square meters
    objectAnalyticsDataList: [
      {
        date: string; // ISO 8601 date string (e.g., "2024-01-01T00:00:00")
        aggregation: string; // "1d" for daily, "1mo" for monthly
        consumption: {
          totalKwh: number;
        };
        degreeDays: {
          heatingDegreeDays: number;
          coolingDegreeDays: number;
          totalDegreeDays: number;
        };
        efficiency: {
          kwhPerSquareMeter: number;
          kwhPerHeatingDegreeDay: number;
          kwhPerCoolingDegreeDay: number;
          kwhPerTotalDegreeDays: number;
        };
      }
    ]
  }
]
```

### Response Example
```json
[
  {
    "objectId": 665,
    "objectName": "Europos pr. 105, Kaunas",
    "totalArea": 6160,
    "objectAnalyticsDataList": [
      {
        "date": "2024-01-01T00:00:00",
        "aggregation": "1d",
        "consumption": {
          "totalKwh": 46134.03600000001
        },
        "degreeDays": {
          "heatingDegreeDays": 18.75,
          "coolingDegreeDays": 0,
          "totalDegreeDays": 18.75
        },
        "efficiency": {
          "kwhPerSquareMeter": 7.489291558441559,
          "kwhPerHeatingDegreeDay": 2460.48192,
          "kwhPerCoolingDegreeDay": 0,
          "kwhPerTotalDegreeDays": 2460.48192
        }
      }
    ]
  }
]
```

## Usage Locations

### 1. **Electricity Consumption per m² Widget**
**File:** `src/features/buildings-overview/components/ConsumptionPerM2Widget.tsx`
- **Purpose:** Display monthly energy consumption normalized by building area
- **Hook Used:** `useMonthlyConsumptionPerM2`
- **Data Processing:** 
  - Fetches data for entire year
  - Filters by selected month
  - Uses `efficiency.kwhPerSquareMeter` for calculations
  - Aggregates multiple data points per month if needed
- **Key Features:**
  - Month selection dropdown
  - Progress bars showing relative consumption
  - Tooltips with detailed consumption, area, and per m² metrics
  - Loading and error states

### 2. **Electricity Consumption per Degree Days Widget**
**File:** `src/features/buildings-overview/components/ConsumptionPerDDWidget.tsx`
- **Purpose:** Display monthly energy consumption normalized by degree days
- **Hook Used:** `useConsumptionPerDegreeDays`
- **Data Processing:**
  - Fetches data for entire year
  - Filters by selected month
  - Uses `degreeDays.totalDegreeDays` for calculations
  - Calculates kWh per degree day ratio
- **Key Features:**
  - Month selection dropdown
  - Progress bars showing relative efficiency
  - Tooltips showing consumption, degree days (heating/cooling), and per DD metrics
  - Loading and error states

## Data Transformation

### Date Parsing
The API returns dates as ISO 8601 strings:
```typescript
const date = new Date(dataPoint.date);
const month = date.getMonth(); // JavaScript: 0-11 (0 = January)
```

### Efficiency Metrics Access
The API provides pre-calculated efficiency metrics:
```typescript
// Consumption per m²
const perM2 = dataPoint.efficiency.kwhPerSquareMeter;

// Consumption per degree day
const totalKwh = dataPoint.consumption.totalKwh;
const totalDD = dataPoint.degreeDays.totalDegreeDays;
const perDD = totalKwh / Math.abs(totalDD);
```

### Month Aggregation
When multiple data points exist for the same month:
```typescript
// Average efficiency over multiple days
const avgEfficiency = totalEfficiency / dataPointCount;

// Sum consumption over multiple days
const monthlyConsumption = sum(dataPoints.map(dp => dp.consumption.totalKwh));
```

## Implementation Files

### Type Definitions
- `src/types/monthly-consumption-api.ts` - API response types

### Hooks
- `src/hooks/useMonthlyConsumptionQuery.ts` - Base query hook
- `src/features/buildings-overview/hooks/useMonthlyConsumptionPerM2.ts` - m² calculations
- `src/features/buildings-overview/hooks/useConsumptionPerDegreeDays.ts` - degree days calculations

### Components
- `src/features/buildings-overview/components/ConsumptionPerM2Widget.tsx` - m² widget
- `src/features/buildings-overview/components/ConsumptionPerDDWidget.tsx` - degree days widget

## Notes
- Data is cached for 5 minutes via React Query
- Customer ID is currently hardcoded to 75
- The API aggregates data based on the `aggregation` field ("1d" or "1mo")
- Degree days can be positive (heating) or negative (cooling)
- Efficiency metrics are pre-calculated by the backend
