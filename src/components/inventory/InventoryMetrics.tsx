import { MetricCard } from "@/components/cards/MetricCard";
import { TrendingUp, Eye, AlertTriangle } from "lucide-react";
import { InventoryMetrics as MetricsType } from "@/types/inventory";
import { MetricCard as MetricCardType } from "@/types";

interface InventoryMetricsProps {
  metrics: MetricsType;
}

export function InventoryMetrics({ metrics }: InventoryMetricsProps) {
  const metricCards: Array<{
    metric: MetricCardType;
    icon: React.ReactNode;
    variant: 'revenue' | 'units' | 'roas';
  }> = [
    {
      metric: {
        title: "Total Recommendations",
        value: metrics.totalRecommendations.value.toString(),
        change: `${metrics.totalRecommendations.change > 0 ? '+' : ''}${metrics.totalRecommendations.change.toFixed(1)}%`,
        changeType: metrics.totalRecommendations.change >= 0 ? 'increase' : 'decrease'
      },
      icon: <TrendingUp className="h-4 w-4" />,
      variant: 'revenue'
    },
    {
      metric: {
        title: "Viewed",
        value: metrics.viewed.value.toString(),
        change: `${metrics.viewed.change > 0 ? '+' : ''}${metrics.viewed.change.toFixed(1)}%`,
        changeType: metrics.viewed.change >= 0 ? 'increase' : 'decrease'
      },
      icon: <Eye className="h-4 w-4" />,
      variant: 'units'
    },
    {
      metric: {
        title: "High Priority",
        value: metrics.highPriority.value.toString(),
        change: `${metrics.highPriority.change > 0 ? '+' : ''}${metrics.highPriority.change.toFixed(1)}%`,
        changeType: metrics.highPriority.change >= 0 ? 'increase' : 'decrease'
      },
      icon: <AlertTriangle className="h-4 w-4" />,
      variant: 'roas'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {metricCards.map((card, index) => (
        <MetricCard
          key={card.metric.title}
          metric={card.metric}
          icon={card.icon}
          variant={card.variant}
        />
      ))}
    </div>
  );
}