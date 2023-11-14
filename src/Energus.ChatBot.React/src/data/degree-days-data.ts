export interface DegreeDaysData {
  date: string;
  degreeDays: number;
}

// Heating degree days data for Lithuania (base temperature 18°C)
// Higher values in winter months, lower in summer
export const degreeDaysData: DegreeDaysData[] = [
  // 2023
  { date: "2023-01-01", degreeDays: 620 },
  { date: "2023-02-01", degreeDays: 580 },
  { date: "2023-03-01", degreeDays: 480 },
  { date: "2023-04-01", degreeDays: 320 },
  { date: "2023-05-01", degreeDays: 180 },
  { date: "2023-06-01", degreeDays: 60 },
  { date: "2023-07-01", degreeDays: 20 },
  { date: "2023-08-01", degreeDays: 25 },
  { date: "2023-09-01", degreeDays: 120 },
  { date: "2023-10-01", degreeDays: 280 },
  { date: "2023-11-01", degreeDays: 450 },
  { date: "2023-12-01", degreeDays: 590 },
  
  // 2024
  { date: "2024-01-01", degreeDays: 600 },
  { date: "2024-02-01", degreeDays: 560 },
  { date: "2024-03-01", degreeDays: 460 },
  { date: "2024-04-01", degreeDays: 300 },
  { date: "2024-05-01", degreeDays: 160 },
  { date: "2024-06-01", degreeDays: 50 },
  { date: "2024-07-01", degreeDays: 15 },
  { date: "2024-08-01", degreeDays: 30 },
  { date: "2024-09-01", degreeDays: 140 },
  { date: "2024-10-01", degreeDays: 300 },
  { date: "2024-11-01", degreeDays: 470 },
  { date: "2024-12-01", degreeDays: 610 },
  
  // 2025
  { date: "2025-01-01", degreeDays: 595 },
  { date: "2025-02-01", degreeDays: 570 },
  { date: "2025-03-01", degreeDays: 470 },
  { date: "2025-04-01", degreeDays: 310 },
  { date: "2025-05-01", degreeDays: 170 },
  { date: "2025-06-01", degreeDays: 55 },
  { date: "2025-07-01", degreeDays: 18 },
  { date: "2025-08-01", degreeDays: 22 },
  { date: "2025-09-01", degreeDays: 130 },
];
