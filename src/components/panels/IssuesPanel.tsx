import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Issue } from "@/types";
import { AlertTriangle, TrendingDown, Zap, DollarSign, AlertCircle } from "lucide-react";

interface IssuesPanelProps {
  issues: Issue[];
}

const issueConfig = {
  high_tacos: {
    label: "High TACOS (>40%)",
    icon: AlertTriangle,
    color: "error" as const,
  },
  zero_sales: {
    label: "Zero Sales",
    icon: AlertCircle,
    color: "error" as const,
  },
  low_roas: {
    label: "LOW ROAS (<2%)",
    icon: TrendingDown,
    color: "warning" as const,
  },
  declining_sales: {
    label: "Declining Sales",
    icon: TrendingDown,
    color: "warning" as const,
  },
  spend_without_sales: {
    label: "Spend without sales",
    icon: DollarSign,
    color: "warning" as const,
  },
};

export function IssuesPanel({ issues }: IssuesPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Issues Overview</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {issues.map((issue) => {
          const config = issueConfig[issue.type];
          const Icon = config.icon;
          
          return (
            <div key={issue.type} className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-3">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{config.label}</span>
              </div>
              <Badge variant={config.color}>{issue.count}</Badge>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}