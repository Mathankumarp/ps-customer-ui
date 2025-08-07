import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Issue } from "@/types";
import { Filter } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterableIssuesPanelProps {
  issues: Issue[];
  onFilterChange?: (filter: string | null) => void;
}

const getIssueColor = (color: string) => {
  switch (color) {
    case 'red': return 'bg-profit-red';
    case 'orange': return 'bg-profit-orange';
    case 'yellow': return 'bg-profit-yellow';
    case 'gray': return 'bg-profit-gray';
    case 'purple': return 'bg-profit-purple';
    default: return 'bg-profit-gray';
  }
};

const getIssueLabel = (type: string) => {
  switch (type) {
    case 'high_tacos': return 'High TACOS (>40%)';
    case 'zero_sales': return 'Zero Sales';
    case 'low_roas': return 'Low ROAS (<2)';
    case 'declining_sales': return 'Declining Sales';
    case 'spend_without_sales': return 'Spend Without Sales';
    default: return type;
  }
};

export function FilterableIssuesPanel({ issues, onFilterChange }: FilterableIssuesPanelProps) {
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  const handleFilterClick = (issueType: string) => {
    const newFilter = selectedFilter === issueType ? null : issueType;
    setSelectedFilter(newFilter);
    onFilterChange?.(newFilter);
  };

  return (
    <Card className="group relative overflow-hidden bg-gradient-to-br from-card to-card/80 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-gradient-to-b from-profit-blue to-profit-purple rounded-full" />
            <CardTitle className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Issues Overview
            </CardTitle>
          </div>
          {selectedFilter && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleFilterClick(selectedFilter)}
            >
              Clear Filter
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {issues.map((issue) => {
          const isSelected = selectedFilter === issue.type;
          
          return (
            <div 
              key={issue.type} 
              className={cn(
                "flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors cursor-pointer",
                isSelected && "bg-muted border-primary"
              )}
              onClick={() => handleFilterClick(issue.type)}
            >
              <div className="flex items-center gap-3">
                <div className={cn("w-3 h-3 rounded-full", getIssueColor(issue.color))} />
                <span className="text-sm font-medium">{getIssueLabel(issue.type)}</span>
              </div>
              <span className="text-sm font-bold">{issue.count}</span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}