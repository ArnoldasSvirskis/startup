import { useMemo } from 'react';

interface UseAllYearsDeltasProps {
  allYearsData: Record<string, { filteredData: any; buildingSummaries: any }>;
  availableYears: string[];
  availableMonths: Array<{ index: number; name: string }>;
}

export function useAllYearsDeltas({ 
  allYearsData, 
  availableYears, 
  availableMonths 
}: UseAllYearsDeltasProps) {
  return useMemo(() => {
    const result: Record<string, { yearOverYearDeltas: any; yearOverYearKwhDeltas: any }> = {};
    
    if (!Array.isArray(availableYears) || !Array.isArray(availableMonths)) {
      return result;
    }
    
    availableYears.forEach(year => {
      const yearDataForYear = allYearsData[year];
      if (!yearDataForYear) return;
      
      const buildingsForYear = Object.keys(yearDataForYear.filteredData);
      
      const percentDeltas: any = {};
      const kwhDeltas: any = {};
      
      buildingsForYear.forEach(building => {
        percentDeltas[building] = {};
        kwhDeltas[building] = {};
        
        availableMonths.forEach(month => {
          const currentYearValue = yearDataForYear.filteredData[building]?.[month.index];
          const prevYearData = allYearsData[String(parseInt(year) - 1)];
          const prevYearValue = prevYearData?.filteredData[building]?.[month.index];
          
          if (currentYearValue !== undefined && prevYearValue !== undefined && currentYearValue > 0 && prevYearValue > 0) {
            const kwhDelta = currentYearValue - prevYearValue;
            const percentDelta = (kwhDelta / prevYearValue) * 100;
            
            percentDeltas[building][month.index] = percentDelta;
            kwhDeltas[building][month.index] = kwhDelta;
          }
        });
      });
      
      result[year] = {
        yearOverYearDeltas: percentDeltas,
        yearOverYearKwhDeltas: kwhDeltas
      };
    });
    
    return result;
  }, [allYearsData, availableYears, availableMonths]);
}
