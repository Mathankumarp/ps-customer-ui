import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricCard as MetricCardType } from "@/types";
import { ArrowUpIcon, ArrowDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  metric: MetricCardType;
  icon?: React.ReactNode;
  variant?: 'revenue' | 'units' | 'spend' | 'roas' | 'tacos' | 'profit';
}

export function MetricCard({ metric, icon, variant = 'revenue' }: MetricCardProps) {
  const isPositive = metric.changeType === 'increase';
  const changeColor = isPositive ? 'text-profit-green' : 'text-profit-red';
  
  // Different hover effects for each card variant
  const getCardStyles = () => {
    const baseStyles = "group relative overflow-hidden border border-border/20 transition-all duration-300";
    
    switch (variant) {
      case 'revenue':
        return `${baseStyles} bg-gradient-to-br from-card to-card/80 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_-10px_hsl(var(--profit-blue)/0.3),0_4px_20px_-2px_rgba(0,0,0,0.15)] hover:-translate-y-2 hover:scale-[1.02]`;
      case 'units':
        return `${baseStyles} bg-gradient-to-br from-card to-emerald-50/30 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_-10px_hsl(142_76%_36%/0.3),0_4px_20px_-2px_rgba(0,0,0,0.15)] hover:-translate-y-2 hover:scale-[1.02]`;
      case 'spend':
        return `${baseStyles} bg-gradient-to-br from-card to-orange-50/30 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_-10px_hsl(25_95%_53%/0.3),0_4px_20px_-2px_rgba(0,0,0,0.15)] hover:-translate-y-2 hover:scale-[1.02]`;
      case 'roas':
        return `${baseStyles} bg-gradient-to-br from-card to-purple-50/30 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_-10px_hsl(262_83%_58%/0.3),0_4px_20px_-2px_rgba(0,0,0,0.15)] hover:-translate-y-2 hover:scale-[1.02]`;
      case 'tacos':
        return `${baseStyles} bg-gradient-to-br from-card to-yellow-50/30 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_-10px_hsl(48_96%_53%/0.3),0_4px_20px_-2px_rgba(0,0,0,0.15)] hover:-translate-y-2 hover:scale-[1.02]`;
      case 'profit':
        return `${baseStyles} bg-gradient-to-br from-card to-indigo-50/30 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_-10px_hsl(217_91%_60%/0.3),0_4px_20px_-2px_rgba(0,0,0,0.15)] hover:-translate-y-2 hover:scale-[1.02]`;
      default:
        return `${baseStyles} bg-gradient-to-br from-card to-card/80 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] hover:shadow-[0_20px_40px_-10px_hsl(var(--profit-blue)/0.3),0_4px_20px_-2px_rgba(0,0,0,0.15)] hover:-translate-y-1`;
    }
  };
  
  const getHoverGradient = () => {
    switch (variant) {
      case 'revenue':
        return 'from-profit-blue/5 via-transparent to-profit-blue/10';
      case 'units':
        return 'from-emerald-500/5 via-transparent to-emerald-500/10';
      case 'spend':
        return 'from-orange-500/5 via-transparent to-orange-500/10';
      case 'roas':
        return 'from-purple-500/5 via-transparent to-purple-500/10';
      case 'tacos':
        return 'from-yellow-500/5 via-transparent to-yellow-500/10';
      case 'profit':
        return 'from-indigo-500/5 via-transparent to-indigo-500/10';
      default:
        return 'from-transparent via-transparent to-primary/5';
    }
  };
  
  return (
    <Card className={getCardStyles()}>
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300", `bg-gradient-to-br ${getHoverGradient()}`)} />
      
      <CardHeader className="relative pb-2">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-border/30 to-border/10 rounded-t-lg"></div>
        <div className="flex items-center gap-2">
          {icon && (
            <div className="text-muted-foreground/60 group-hover:text-profit-blue transition-colors">
              {icon}
            </div>
          )}
          <CardTitle className="text-sm font-medium text-muted-foreground/80 group-hover:text-muted-foreground transition-colors">
            {metric.title}
          </CardTitle>
        </div>
      </CardHeader>
      
      <CardContent className="relative space-y-0">
        {/* Main Value */}
        <div className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent mb-3">
          {metric.value}
        </div>
        
        {/* Bottom Section - Two Columns */}
        <div className="flex justify-between text-xs">
          {/* Left Column: Last Month & Target */}
          <div className="space-y-1 text-muted-foreground/70">
            {metric.projected && (
              <div>Projected: <span className="font-medium text-foreground/80">{metric.projected}</span></div>
            )}
            {metric.lastMonth && (
              <div>Last Month: <span className="font-medium text-foreground/80">{metric.lastMonth}</span></div>
            )}
            {metric.target && (
              <div>Target: <span className="font-medium text-profit-orange">{metric.target}</span></div>
            )}
          </div>
          
          {/* Right Column: Change & Historical Data */}
          <div className="text-right space-y-1">
            {/* Change Percentage */}
            <div className="flex items-center justify-end gap-1">
              {isPositive ? (
                <ArrowUpIcon className="h-3 w-3 text-profit-green" />
              ) : (
                <ArrowDownIcon className="h-3 w-3 text-profit-red" />
              )}
              <span className={cn("text-sm font-semibold", changeColor)}>
                {metric.change}
              </span>
            </div>
            
            {/* Historical Data */}
            <div className="space-y-0.5 text-muted-foreground/70">
              {metric.twoMonthsAgo && (
                <div>2 Mo Ago: <span className="font-medium">{metric.twoMonthsAgo}</span></div>
              )}
              {metric.threeMonthsAgo && (
                <div>3 Mo Ago: <span className="font-medium">{metric.threeMonthsAgo}</span></div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}