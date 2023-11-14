import { DataDomain, DomainDataPoint } from '../types/building-analysis';
import { buildingKwhData } from '@/data/building-kwh-data';

/**
 * Generate mock data for different domains with building suffix
 */
export function generateMockDomainData(
  building: string,
  dateRange: { from: Date; to: Date },
  domains: DataDomain[],
  buildingSuffix: string = ''
): DomainDataPoint[] {
  const data: DomainDataPoint[] = [];

  // Get real electricity consumption data
  const electricityData = buildingKwhData.filter(
    (item) =>
      item.building === building &&
      new Date(item.date) >= dateRange.from &&
      new Date(item.date) <= dateRange.to
  );

  domains.forEach((domain) => {
    const domainKey = buildingSuffix ? `${domain} (Building ${buildingSuffix})` : domain;
    
    if (domain === 'Electricity Consumption') {
      // Use real data for electricity consumption
      electricityData.forEach((item) => {
        data.push({
          date: item.date,
          value: item.kwh,
          domain: domainKey as DataDomain,
        });
      });
    } else {
      // Generate mock data for other domains
      electricityData.forEach((item) => {
        const baseValue = domain === 'Microclimate' ? 20 : 15;
        const variance = domain === 'Microclimate' ? 5 : 3;
        const monthFactor = new Date(item.date).getMonth() / 12;
        
        data.push({
          date: item.date,
          value: baseValue + variance * Math.sin(monthFactor * Math.PI * 2) + Math.random() * 2,
          domain: domainKey as DataDomain,
        });
      });
    }
  });

  return data;
}

/**
 * Combine data from multiple buildings into chart format
 */
export function combineChartData(data: DomainDataPoint[]): any[] {
  const grouped = data.reduce((acc, item) => {
    if (!acc[item.date]) {
      acc[item.date] = { date: item.date };
    }
    acc[item.date][item.domain] = item.value;
    return acc;
  }, {} as Record<string, any>);

  return Object.values(grouped).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
}

/**
 * Transform domain data into chart format (legacy - kept for compatibility)
 */
export function transformToChartData(data: DomainDataPoint[]): any[] {
  return combineChartData(data);
}
