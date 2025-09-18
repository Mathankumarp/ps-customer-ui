import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Eye, AlertTriangle, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { RecommendationMetrics as MetricsType } from "@/types/recommendations";

interface RecommendationMetricsProps {
  metrics: MetricsType;
}

export function RecommendationMetrics({ metrics }: RecommendationMetricsProps) {
  const metricCards = [
    {
      title: "Total Recommendations",
      value: metrics.totalRecommendations.value,
      change: metrics.totalRecommendations.change,
      icon: <FileText className="h-4 w-4" />,
      gradient: "from-profit-blue to-profit-purple"
    },
    {
      title: "Viewed",
      value: metrics.viewed.value,
      change: metrics.viewed.change,
      icon: <Eye className="h-4 w-4" />,
      gradient: "from-profit-green to-profit-blue"
    },
    {
      title: "High Priority",
      value: metrics.highPriority.value,
      change: metrics.highPriority.change,
      icon: <AlertTriangle className="h-4 w-4" />,
      gradient: "from-profit-orange to-profit-red"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {metricCards.map((metric, index) => (
        <Card key={metric.title} className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 border border-border/50 hover:border-primary/20">
          {/* Background Gradient */}
          <div className={cn(
            "absolute inset-0 bg-gradient-to-br opacity-[0.02] group-hover:opacity-[0.05] transition-opacity duration-300",
            metric.gradient
          )} />
          
          <CardHeader className="relative pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {metric.title}
              </CardTitle>
              <div className={cn(
                "p-2 rounded-lg bg-gradient-to-br shadow-sm",
                metric.gradient
              )}>
                <div className="text-white">
                  {metric.icon}
                </div>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="relative pt-0">
            <div className="space-y-2">
              {/* Main Value */}
              <div className="text-2xl font-bold text-foreground">
                {metric.value.toLocaleString()}
              </div>
              
              {/* Change Indicator */}
              {/* <div className="flex items-center gap-2">
                <div className={cn(
                  "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
                  metric.change >= 0 
                    ? "text-profit-green bg-profit-green/10" 
                    : "text-profit-red bg-profit-red/10"
                )}>
                  {metric.change >= 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {Math.abs(metric.change)} from last period
                </div>
              </div> */}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}