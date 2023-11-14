import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingSpinner } from '@/core/components/LoadingSpinner';
import { usePortfolioTrendData } from '../hooks/usePortfolioTrendData';
import { formatNumber } from '@/core/utils/formatters';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Dot,
} from 'recharts';

interface PortfolioTrendChartProps {
  customerId: number;
}

export function PortfolioTrendChart({ customerId }: PortfolioTrendChartProps) {
  const { trendData, isLoading, currentYear, previousYear } = usePortfolioTrendData({ customerId });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Portfolio Consumption - Last 12 Months
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center py-12">
          <LoadingSpinner size="md" />
        </CardContent>
      </Card>
    );
  }

  if (trendData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Portfolio Consumption - Last 12 Months
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No data available</p>
        </CardContent>
      </Card>
    );
  }

  const CustomDot = (props: any) => {
    const { cx, cy, payload, dataKey } = props;
    
    // Only highlight current year significant changes
    if (dataKey === 'currentYear' && payload.hasSignificantChange) {
      return (
        <Dot
          cx={cx}
          cy={cy}
          r={6}
          fill="hsl(var(--destructive))"
          stroke="hsl(var(--background))"
          strokeWidth={2}
        />
      );
    }
    
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">
          Portfolio Consumption - Last 12 Months
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={trendData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="month"
              stroke="hsl(var(--foreground))"
              style={{ fontSize: '12px' }}
            />
            <YAxis
              stroke="hsl(var(--foreground))"
              style={{ fontSize: '12px' }}
              tickFormatter={(value) => formatNumber(value / 1000) + 'k'}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
              }}
              labelStyle={{ color: 'hsl(var(--foreground))' }}
              formatter={(value: number, name: string) => [
                `${formatNumber(value)} kWh`,
                name === 'currentYear' ? `${currentYear} Electricity` : `${previousYear} Electricity`
              ]}
            />
            <Legend
              formatter={(value) => 
                value === 'currentYear' 
                  ? `${currentYear} Electricity, kWh` 
                  : `${previousYear} Electricity, kWh`
              }
            />
            <Line
              type="monotone"
              dataKey="currentYear"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              dot={<CustomDot />}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="previousYear"
              stroke="#AEBCC6"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
