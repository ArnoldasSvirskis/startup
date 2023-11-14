import { TableDataRow } from './transformTimeSeriesForTable';

/**
 * Export table data to CSV file
 */
export function exportToCsv(data: TableDataRow[], filename: string = 'building-data.csv') {
  if (data.length === 0) return;

  // Define CSV headers
  const headers = ['Timestamp', 'Building', 'Metric', 'Value', 'Unit', 'Status'];
  
  // Create CSV rows
  const csvRows = [
    headers.join(','),
    ...data.map(row => [
      row.timestamp,
      `"${row.buildingName}"`,
      `"${row.metricLabel}"`,
      row.value.toFixed(2),
      row.unit,
      row.status
    ].join(','))
  ];

  // Create blob and trigger download
  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
