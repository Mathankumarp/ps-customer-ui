import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TacosBucket } from "@/types";
import { Filter } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterableTacosBucketsPanelProps {
  buckets: TacosBucket[];
  onFilterChange?: (filter: string | null) => void;
}

const getBucketColor = (color: string) => {
  switch (color) {
    case 'gray': return 'bg-profit-gray';
    case 'green': return 'bg-profit-green';
    case 'blue': return 'bg-profit-blue';
    case 'orange': return 'bg-profit-orange';
    case 'red': return 'bg-profit-red';
    case 'darkred': return 'bg-profit-red';
    default: return 'bg-profit-gray';
  }
};

export function FilterableTacosBucketsPanel({ buckets, onFilterChange }: FilterableTacosBucketsPanelProps) {
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  const handleFilterClick = (bucketLabel: string) => {
    const newFilter = selectedFilter === bucketLabel ? null : bucketLabel;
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
              TACOS Buckets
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
        {buckets.map((bucket) => {
          const isSelected = selectedFilter === bucket.label;
          
          return (
            <div 
              key={bucket.label}
              className={cn(
                "flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors cursor-pointer",
                isSelected && "bg-muted border-primary"
              )}
              onClick={() => handleFilterClick(bucket.label)}
            >
              <div className="flex items-center gap-3">
                <div className={cn("w-3 h-3 rounded-full", getBucketColor(bucket.color))} />
                <span className="text-sm font-medium">{bucket.label}</span>
              </div>
              <span className="text-sm font-bold">{bucket.percentage}%</span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}