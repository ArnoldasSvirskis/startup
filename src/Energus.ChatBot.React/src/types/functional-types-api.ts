// Types for Functional Types API

export interface FunctionalType {
  functionalTypeCode: string;
  aggregationTypeCode: string;
  systemTypeCode: string;
}

export interface ObjectFunctionalTypes {
  objectIds: number[];
  functionalTypes: FunctionalType[];
}

export type FunctionalTypesResponse = ObjectFunctionalTypes[];

// Predefined functional type configurations for UI
export const FUNCTIONAL_TYPE_CONFIG = {
  energy: {
    label: 'Energy',
    options: [
      {
        label: 'Electricity',
        code: 'energyPowerImported',
        aggregation: 'sum',
        system: '',
        unit: 'kWh',
      },
      {
        label: 'Heating',
        code: 'heatingEnergyConsumption',
        aggregation: 'sum',
        system: '',
        unit: 'MWh',
      },
    ],
  },
  microclimate: {
    label: 'Microclimate',
    options: [
      {
        label: 'Indoor Temperature',
        code: 'microclimateIndoorAirTemperature',
        aggregation: 'mean',
        system: '',
        unit: '°C',
      },
      {
        label: 'Indoor CO2',
        code: 'microclimateIndoorCO2Level',
        aggregation: 'mean',
        system: '',
        unit: 'ppm',
      },
      {
        label: 'Indoor Humidity',
        code: 'microclimateIndoorHumidity',
        aggregation: 'mean',
        system: '',
        unit: '%',
      },
    ],
  },
  outdoor: {
    label: 'Outdoor',
    options: [
      {
        label: 'Outdoor Temperature (Sensor)',
        code: 'outdoorAirTemperature',
        aggregation: 'mean',
        system: '',
        unit: '°C',
      },
      {
        label: 'Weather Temperature',
        code: 'weatherTemperature',
        aggregation: 'mean',
        system: 'weather',
        unit: '°C',
      },
      {
        label: 'Cloud Cover',
        code: 'cloudCoverPercentage',
        aggregation: 'mean',
        system: 'weather',
        unit: '%',
      },
      {
        label: 'UV Index',
        code: 'uvIndex',
        aggregation: 'mean',
        system: 'weather',
        unit: '',
      },
      {
        label: 'Weather CO2',
        code: 'weatherCO2Level',
        aggregation: 'mean',
        system: 'weather',
        unit: 'ppm',
      },
      {
        label: 'Weather Humidity',
        code: 'weatherRelativeHumidity',
        aggregation: 'mean',
        system: 'weather',
        unit: '%',
      },
      {
        label: 'Wind Speed',
        code: 'windSpeed',
        aggregation: 'mean',
        system: 'weather',
        unit: 'm/s',
      },
    ],
  },
  degreeDays: {
    label: 'Degree Days',
    options: [
      {
        label: 'Heating Degree Days',
        code: 'heatingDegreeDays',
        aggregation: 'sum',
        system: '',
        unit: 'DD',
      },
      {
        label: 'Cooling Degree Days',
        code: 'coolingDegreeDays',
        aggregation: 'sum',
        system: '',
        unit: 'DD',
      },
      {
        label: 'Total Degree Days',
        code: 'totalDegreeDays',
        aggregation: 'sum',
        system: '',
        unit: 'DD',
      },
    ],
  },
} as const;
