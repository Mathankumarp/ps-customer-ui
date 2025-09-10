import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TacosBucket } from "@/types";
import { Filter } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterableTacosBucketsPanelProps {
  buckets: TacosBucket[];
  onFilterChange?: (filter: string | null) => void;
  selectedFilter?: string | null;
  tacosPanelBadge?: string; // Add this prop for the panel-level badge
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

// Define which filters belong to which panel
const ISSUE_FILTERS = ['high_tacos', 'zero_sales', 'low_roas', 'declining_sales', 'spend_without_sales'];
const TACOS_FILTERS = ['No Spend', 'Up to 15%', '15% to 25%', '25% to 40%', '40% to 60%', 'TACOS 60+'];

export function FilterableTacosBucketsPanel({ buckets, onFilterChange, selectedFilter: externalSelectedFilter, tacosPanelBadge }: FilterableTacosBucketsPanelProps) {
  const [internalSelectedFilter, setInternalSelectedFilter] = useState<string | null>(null);
  
  // Debug logging
  console.log('FilterableTacosBucketsPanel - tacosPanelBadge:', tacosPanelBadge);
  
  // Use external selectedFilter if provided, otherwise use internal state
  const selectedFilter = externalSelectedFilter !== undefined ? externalSelectedFilter : internalSelectedFilter;
  
  // Show selected filter if it's a TACOS filter (based on predefined mapping)
  const isTacosFilter = selectedFilter && TACOS_FILTERS.includes(selectedFilter);
  const displaySelectedFilter = isTacosFilter ? selectedFilter : null;

  const handleFilterClick = (bucketLabel: string) => {
    const newFilter = selectedFilter === bucketLabel ? null : bucketLabel;
    
    // Update internal state if using internal state
    if (externalSelectedFilter === undefined) {
      setInternalSelectedFilter(newFilter);
    }
    
    onFilterChange?.(newFilter);
  };

  return (
    <Card className="group relative overflow-hidden bg-gradient-to-br from-card to-card/80 border border-border/20 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] hover:shadow-[0_8px_25px_-3px_rgba(0,0,0,0.15),0_4px_20px_-2px_rgba(0,0,0,0.1)] transition-all duration-300">
      <CardHeader className="pb-4 relative">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-border/30 to-border/10 rounded-t-lg"></div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-gradient-to-b from-profit-blue to-profit-purple rounded-full" />
            <CardTitle className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              TACOS Buckets
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {tacosPanelBadge && (
              <div className="text-xs text-muted-foreground bg-background/50 px-2 py-1 rounded border">
                {tacosPanelBadge}
              </div>
            )}
            {displaySelectedFilter && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleFilterClick(displaySelectedFilter)}
              >
                Clear Filter
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {buckets.map((bucket) => {
          const isSelected = displaySelectedFilter === bucket.label;
          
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