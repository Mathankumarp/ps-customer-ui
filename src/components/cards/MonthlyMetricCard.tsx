import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

interface MonthlyMetricData {
  title: string;
  current: { value: string; period: string };
  last: { value: string; period: string };
  twoWeeksAgo?: { value: string; period: string };
  threeWeeksAgo?: { value: string; period: string };
  projected?: { value: string; period: string };
  target?: { value: string; period: string };
  change: string;
  trend: 'up' | 'down' | 'neutral';
}

interface MonthlyMetricCardProps {
  metric: MonthlyMetricData;
  icon?: React.ReactNode;
  variant?: 'revenue' | 'units' | 'spend' | 'roas' | 'tacos' | 'profit';
}

export function MonthlyMetricCard({ metric, icon, variant = 'revenue' }: MonthlyMetricCardProps) {
  const isPositiveChange = metric.trend === 'up';
  const isNegativeChange = metric.trend === 'down';

  const variantStyles = {
    revenue: 'from-profit-green/20 to-profit-green/5 border-profit-green/20',
    units: 'from-profit-blue/20 to-profit-blue/5 border-profit-blue/20',
    spend: 'from-profit-orange/20 to-profit-orange/5 border-profit-orange/20',
    roas: 'from-profit-purple/20 to-profit-purple/5 border-profit-purple/20',
    tacos: 'from-profit-red/20 to-profit-red/5 border-profit-red/20',
    profit: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/20'
  };

  const iconColors = {
    revenue: 'text-profit-green',
    units: 'text-profit-blue',
    spend: 'text-profit-orange',
    roas: 'text-profit-purple',
    tacos: 'text-profit-red',
    profit: 'text-emerald-500'
  };

  return (
    <Card className={cn(
      "bg-gradient-to-br backdrop-blur-sm border shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]",
      variantStyles[variant]
    )}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {metric.title}
        </CardTitle>
        {icon && (
          <div className={cn("opacity-70", iconColors[variant])}>
            {icon}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Current Period - Prominent */}
          <div className="space-y-1">
            <div className="text-2xl md:text-3xl font-bold text-foreground">
              {metric.current.value}
            </div>
            <div className="flex items-center gap-2">
              <Badge 
                variant="secondary" 
                className={cn(
                  "text-xs font-medium",
                  isPositiveChange && "bg-profit-green/20 text-profit-green border-profit-green/30",
                  isNegativeChange && "bg-destructive/20 text-destructive border-destructive/30"
                )}
              >
                <div className={cn(
                  "flex items-center gap-1",
                  isPositiveChange && "text-profit-green",
                  isNegativeChange && "text-destructive"
                )}>
                  {isPositiveChange && <TrendingUp className="h-3 w-3" />}
                  {isNegativeChange && <TrendingDown className="h-3 w-3" />}
                  {metric.change}
                </div>
              </Badge>
              <span className="text-xs text-muted-foreground">{metric.current.period}</span>
            </div>
          </div>

          {/* Week-wise data in vertical layout */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border/50">
            {/* Left side - Projected, Last Week, Target */}
            <div className="space-y-2">
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">Projected</div>
                <div className="text-sm font-semibold text-foreground">
                  {metric.projected?.value || 'N/A'}
                </div>
              </div>
            <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">Last Month</div>
              <div className="text-sm font-semibold text-foreground">
                {metric.last.value}
              </div>
            </div>
            <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">Target</div>
                <div className="text-sm font-semibold text-orange-500">
                  {metric.target?.value || 'N/A'}
                </div>
              </div>
            </div>
            
            {/* Right side - 2 Weeks Ago, 3 Weeks Ago */}
            <div className="space-y-2">
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">2 Month Ago</div>
                <div className="text-sm font-semibold text-foreground">
                  {metric.twoWeeksAgo?.value || 'N/A'}
              </div>
            </div>
            <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">3 Month Ago</div>
              <div className="text-sm font-semibold text-foreground">
                  {metric.threeWeeksAgo?.value || 'N/A'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
