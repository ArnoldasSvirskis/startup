import { GetCustomerObjectTableDataResponse } from "@/hooks/useCustomerObjectDataPaginatedQuery";

const LITHUANIAN_MONTHS: Record<number, string> = {
  1: "SAUSIS",
  2: "VASARIS",
  3: "KOVAS",
  4: "BALANDIS",
  5: "GEGUŽĖ",
  6: "BIRŽELIS",
  7: "LIEPA",
  8: "RUGPJŪTIS",
  9: "RUGSĖJIS",
  10: "SPALIS",
  11: "LAPKRITIS",
  12: "GRUODIS",
};

export interface EnergyData {
  id: string;
  week?: number | string;
  month?: string;
  monthNumber: number;
  year: number;
  yearMonth?: string;
  dataType?: "weekly" | "min" | "max" | "summary";
  displayOrder?: number;
  [key: string]: any; // dynamic building/object names
}

export const transformBackendDataToEnergyData = (
  backendData: GetCustomerObjectTableDataResponse | null
): EnergyData[] => {
  const allData: EnergyData[] = [];
  if (!backendData || !backendData.objectData) return allData;

  const weeklyDataMap = new Map<string, EnergyData>();

  backendData.objectData.forEach((obj: any) => {
    const weeklyMeasures = obj.weeklyMeasures || obj.weeklyMeasuredValues || [];
    weeklyMeasures.forEach((measure: any) => {
      const recordId = `${measure.year}-${measure.month}-${measure.week}`;

      if (!weeklyDataMap.has(recordId)) {
        weeklyDataMap.set(recordId, {
          id: recordId,
          week: measure.week,
          month: LITHUANIAN_MONTHS[measure.month],
          monthNumber: measure.month,
          year: measure.year,
          yearMonth: `${measure.year} - ${LITHUANIAN_MONTHS[measure.month]}`,
          dataType: "weekly",
        });
      }

      const record = weeklyDataMap.get(recordId)!;
      const objName = obj.name || obj.objectName;

      record[objName] = measure.value;
      record[`${objName}_delta`] = measure.deltaValue;
      record[`${objName}_deltaPercentage`] = measure.deltaPercentageValue;
      record[`${objName}_trend`] = measure.trendScore;
    });
  });

  const weeklyRows = Array.from(weeklyDataMap.values());
  allData.push(...weeklyRows);

  // --- Add yearly min/max rows ---
  const years = Array.from(new Set(weeklyRows.map((row) => row.year))).sort();
  const objectNames = backendData.objectData.map((obj) => obj.name);

  years.forEach((year) => {
    const yearData = weeklyRows.filter((row) => row.year === year);
    if (yearData.length === 0) return;

    const yearMinRecord: EnergyData = {
      id: `summary-min-${year}`,
      year,
      dataType: "min",
      month: "",
      monthNumber: -1,
      week: 0,
    };

    const yearMaxRecord: EnergyData = {
      id: `summary-max-${year}`,
      year,
      dataType: "max",
      month: "",
      monthNumber: -1,
      week: 99,
    };

    objectNames.forEach((objName) => {
      const values = yearData
        .map((row) => row[objName])
        .filter((val) => val !== undefined && val !== null) as number[];

      if (values.length > 0) {
        yearMinRecord[objName] = Math.min(...values);
        yearMaxRecord[objName] = Math.max(...values);
      }
    });

    allData.unshift(yearMaxRecord, yearMinRecord);
  });

  const yearsDesc = Array.from(new Set(allData.map((r) => r.year))).sort((a, b) => b - a);

  const mins: EnergyData[] = [];
  const maxs: EnergyData[] = [];
  const weeklyRowsSorted: EnergyData[] = [];

  yearsDesc.forEach((year) => {
    const minRow = allData.find((r) => r.dataType === "min" && r.year === year);
    if (minRow) mins.push(minRow);

    const maxRow = allData.find((r) => r.dataType === "max" && r.year === year);
    if (maxRow) maxs.push(maxRow);

    weeklyRowsSorted.push(
      ...allData
        .filter((r) => r.dataType === "weekly" && r.year === year)
        .sort((a, b) => {
          if (a.monthNumber !== b.monthNumber) return b.monthNumber - a.monthNumber;
          return (b.week as number) - (a.week as number);
        })
    );
  });

  const orderedRows = [...mins, ...maxs, ...weeklyRowsSorted];
  orderedRows.forEach((row, idx) => (row.displayOrder = idx + 1));

  return orderedRows;
};
