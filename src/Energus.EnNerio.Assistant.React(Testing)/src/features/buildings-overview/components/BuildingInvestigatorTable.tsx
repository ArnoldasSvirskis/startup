import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SeriesInfo } from '../utils/transformTimeSeriesData';
import { transformTimeSeriesForTable, TableDataRow } from '../utils/transformTimeSeriesForTable';
import { exportToCsv } from '../utils/exportToCsv';
import { useSorting } from '@/core/hooks/useSorting';
import { SortIcon } from '@/core/components/SortIcon';

interface BuildingInvestigatorTableProps {
  data: Array<{ date: string; [key: string]: string | number }>;
  seriesInfo: SeriesInfo[];
}

export function BuildingInvestigatorTable({ data, seriesInfo }: BuildingInvestigatorTableProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const { sortConfig, handleSort, getSortDirection } = useSorting('timestamp', 'desc');

  // Transform data for table display
  const tableData = useMemo(() => {
    return transformTimeSeriesForTable(data, seriesInfo);
  }, [data, seriesInfo]);

  // Filter data based on search query
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return tableData;

    const query = searchQuery.toLowerCase();
    return tableData.filter(
      (row) =>
        row.timestamp.toLowerCase().includes(query) ||
        row.buildingName.toLowerCase().includes(query) ||
        row.metricLabel.toLowerCase().includes(query) ||
        row.value.toString().includes(query)
    );
  }, [tableData, searchQuery]);

  // Sort filtered data
  const sortedData = useMemo(() => {
    if (!sortConfig) return filteredData;

    return [...filteredData].sort((a, b) => {
      let aValue: any = a[sortConfig.key as keyof TableDataRow];
      let bValue: any = b[sortConfig.key as keyof TableDataRow];

      // Handle timestamp sorting using Date object
      if (sortConfig.key === 'timestamp') {
        aValue = a.timestampDate.getTime();
        bValue = b.timestampDate.getTime();
      }

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortConfig]);

  // Get first metric label for title
  const titleMetric = seriesInfo.length > 0 ? seriesInfo[0].metricLabel : 'Data';

  const handleExport = () => {
    exportToCsv(sortedData, `building-analysis-${titleMetric.toLowerCase().replace(/\s+/g, '-')}.csv`);
  };

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="space-y-4 mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Historical Data - {titleMetric}</h2>
          <Button onClick={handleExport} variant="outline" size="sm" className="gap-2">
            <Download size={16} />
            Export CSV
          </Button>
        </div>

        {/* Search and Record Count */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by timestamp, building, or value..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>
          <div className="text-sm text-muted-foreground">
            Showing {sortedData.length} of {tableData.length} records
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead 
                className="cursor-pointer select-none hover:bg-muted/50"
                onClick={() => handleSort('timestamp')}
              >
                <div className="flex items-center">
                  Timestamp
                  <SortIcon direction={getSortDirection('timestamp')} />
                </div>
              </TableHead>
              <TableHead>Building</TableHead>
              <TableHead>Metric</TableHead>
              <TableHead 
                className="cursor-pointer select-none hover:bg-muted/50 text-right"
                onClick={() => handleSort('value')}
              >
                <div className="flex items-center justify-end">
                  Value
                  <SortIcon direction={getSortDirection('value')} />
                </div>
              </TableHead>
              <TableHead>Unit</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  {searchQuery ? 'No results found' : 'No data available'}
                </TableCell>
              </TableRow>
            ) : (
              sortedData.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-sm">{row.timestamp}</TableCell>
                  <TableCell>{row.buildingName}</TableCell>
                  <TableCell>{row.metricLabel}</TableCell>
                  <TableCell className="text-right font-semibold">{row.value.toFixed(2)}</TableCell>
                  <TableCell>{row.unit}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-green-500/10 text-green-700 border-green-500/20">
                      {row.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
