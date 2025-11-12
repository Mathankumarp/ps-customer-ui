import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DashboardChartSeries } from "@/types";
import { Button } from "@/components/ui/button";
import { Calendar, CalendarDays, LineChart as LineChartIcon, BarChart3 } from "lucide-react";

interface AdSpendChartProps {
  data: DashboardChartSeries;
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatAxisLabel = (raw: string | number): string => {
  if (raw === null || raw === undefined) return '';
  const value = String(raw).trim();
  if (!value) return '';

  const isoPattern = /^\d{4}-\d{2}-\d{2}$/;
  if (isoPattern.test(value)) {
    const dateObj = new Date(`${value}T00:00:00Z`);
    if (!Number.isNaN(dateObj.getTime())) {
      return `${dateObj.getUTCDate().toString().padStart(2, '0')} ${MONTH_LABELS[dateObj.getUTCMonth()]}`;
    }
  }

  const normalized = value.replace(/-/g, '/');
  const parts = normalized.split('/').map((part) => part.trim()).filter(Boolean);

  if (parts.length >= 3) {
    const day = Number(parts[0]);
    const month = Number(parts[1]);
    if (!Number.isNaN(day) && !Number.isNaN(month) && month >= 1 && month <= 12) {
      return `${day.toString().padStart(2, '0')} ${MONTH_LABELS[month - 1]}`;
    }
  }

  return value;
};

export function AdSpendChart({ data }: AdSpendChartProps) {
  const [granularity, setGranularity] = useState<'weekly' | 'daily'>('daily');

  const hasWeeklyData = (data.weekly?.length ?? 0) > 0;
  const hasDailyData = (data.daily?.length ?? 0) > 0;

  const resolvedGranularity = useMemo<'weekly' | 'daily'>(() => {
    if (granularity === 'daily' && !hasDailyData && hasWeeklyData) {
      return 'weekly';
    }
    if (granularity === 'weekly' && !hasWeeklyData && hasDailyData) {
      return 'daily';
    }
    return granularity;
  }, [granularity, hasDailyData, hasWeeklyData]);

  const resolvedData = resolvedGranularity === 'weekly' ? data.weekly : data.daily;
  const axisKey = resolvedGranularity === 'weekly' ? 'week' : 'date';
  const axisInterval = resolvedGranularity === 'daily' ? 2 : 0;
  const labelFormatterPrefix = resolvedGranularity === 'weekly' ? 'Week of' : 'Date';
  const Icon = resolvedGranularity === 'weekly' ? CalendarDays : Calendar;

  return (
    <Card className="group relative overflow-hidden bg-gradient-to-br from-card to-card/80 border border-border/20 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] hover:shadow-[0_8px_25px_-3px_rgba(0,0,0,0.15),0_4px_20px_-2px_rgba(0,0,0,0.1)] transition-all duration-300">
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 bg-muted/20 px-3 py-1.5 rounded-lg w-fit">
            <Icon className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground font-medium">
              {resolvedGranularity === 'weekly' ? 'Weekly trend (start of week)' : 'Daily trend'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={resolvedGranularity === 'weekly' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setGranularity('weekly')}
              disabled={!hasWeeklyData}
            >
              <CalendarDays className="mr-2 h-4 w-4" />
              Weekly
            </Button>
            <Button
              type="button"
              variant={resolvedGranularity === 'daily' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setGranularity('daily')}
              disabled={!hasDailyData}
            >
              <LineChartIcon className="mr-2 h-4 w-4" />
              Daily
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {resolvedData.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-muted-foreground mb-2">No Chart Data Available</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
              No chart data found for the currently applied filters.
            </p>
            <p className="text-xs text-muted-foreground">
              Try adjusting your search criteria or filters to see results.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart
              data={resolvedData}
              margin={{
                top: 60,
                right: 10,
                left: 10,
                bottom: 10,
              }}
            >
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
            <XAxis 
              dataKey={axisKey}
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              angle={-45}
              textAnchor="end"
              height={80}
              interval={axisInterval}
              tickFormatter={formatAxisLabel}
            />
            <YAxis 
              yAxisId="left"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              domain={[0, 35000]}
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              domain={[0, 200]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
              }}
              formatter={(value: number, name: string) => {
                if (name === 'adSpend') return [`₹${value.toLocaleString()}`, 'Ad Spend'];
                if (name === 'unitsSold') return [`${value}`, 'Units Sold'];
                if (name === 'promotionCost') return [`₹${value.toLocaleString()}`, 'Promotion Cost'];
                return [value, name];
              }}
              labelFormatter={(label) => `${labelFormatterPrefix}: ${formatAxisLabel(label)}`}
            />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="line"
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="adSpend"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 2 }}
              activeDot={{ r: 4, stroke: '#3b82f6', strokeWidth: 2, fill: '#ffffff' }}
              name="Ad Spend"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="unitsSold"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ fill: '#10b981', strokeWidth: 2, r: 2 }}
              activeDot={{ r: 4, stroke: '#10b981', strokeWidth: 2, fill: '#ffffff' }}
              name="Units Sold"
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="promotionCost"
              stroke="#f59e0b"
              strokeWidth={3}
              dot={{ fill: '#f59e0b', strokeWidth: 2, r: 2 }}
              activeDot={{ r: 4, stroke: '#f59e0b', strokeWidth: 2, fill: '#ffffff' }}
              name="Promotion Cost"
            />
          </LineChart>
        </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}