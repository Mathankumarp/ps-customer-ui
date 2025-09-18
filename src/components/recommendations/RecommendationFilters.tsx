import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, Filter, X, Check, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { RecommendationFilters as FilterTypes, RecommendationFilterOptions } from "@/types/recommendations";

interface RecommendationFiltersProps {
  filters: FilterTypes;
  onFiltersChange: (filters: FilterTypes) => void;
  filterOptions?: RecommendationFilterOptions;
  isLoading: boolean;
  type: 'campaign' | 'promotion' | 'pricing' | 'inventory';
}

export function RecommendationFilters({ 
  filters, 
  onFiltersChange, 
  filterOptions, 
  isLoading,
  type 
}: RecommendationFiltersProps) {
  const [skuOpen, setSkuOpen] = useState(false);
  const { toast } = useToast();

  const handleFilterChange = (filterType: keyof FilterTypes, values: string[]) => {
    const newFilters = { ...filters, [filterType]: values };
    onFiltersChange(newFilters);
  };

  const clearAllFilters = () => {
    onFiltersChange({
      category: [],
      priority: [],
      sku: []
    });
  };

  const getActiveFilterCount = () => {
    return filters.category.length + filters.priority.length + filters.sku.length;
  };

  const handleDownloadCSV = async () => {
    try {
      // In a real app, this would call an API to generate and download CSV
      toast({
        title: "Export Started",
        description: `${type.charAt(0).toUpperCase() + type.slice(1)} recommendations export will begin shortly.`,
      });
      
      // Mock CSV download
      const csvContent = `data:text/csv;charset=utf-8,SKU,ASIN,Recommendation,Priority,Status\nSKU-001,B07XYZ123,Sample Recommendation,High,Not Implemented`;
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `${type}-recommendations.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
            <Skeleton className="h-10 w-32" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Category</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <Filter className="mr-2 h-4 w-4" />
                    {filters.category.length > 0 
                      ? `${filters.category.length} selected` 
                      : "All categories"
                    }
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="start">
                  <div className="p-4 space-y-2">
                    {filterOptions?.categories.map((category) => (
                      <div key={category} className="flex items-center space-x-2">
                        <Checkbox
                          id={`category-${category}`}
                          checked={filters.category.includes(category)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              handleFilterChange('category', [...filters.category, category]);
                            } else {
                              handleFilterChange('category', filters.category.filter(c => c !== category));
                            }
                          }}
                        />
                        <Label htmlFor={`category-${category}`} className="text-sm">
                          {category}
                        </Label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Priority Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Priority</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <Filter className="mr-2 h-4 w-4" />
                    {filters.priority.length > 0 
                      ? `${filters.priority.length} selected` 
                      : "All priorities"
                    }
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="start">
                  <div className="p-4 space-y-2">
                    {filterOptions?.priorities.map((priority) => (
                      <div key={priority} className="flex items-center space-x-2">
                        <Checkbox
                          id={`priority-${priority}`}
                          checked={filters.priority.includes(priority)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              handleFilterChange('priority', [...filters.priority, priority]);
                            } else {
                              handleFilterChange('priority', filters.priority.filter(p => p !== priority));
                            }
                          }}
                        />
                        <Label htmlFor={`priority-${priority}`} className="text-sm">
                          {priority}
                        </Label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* SKU Filter (Searchable) */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">SKU</Label>
              <Popover open={skuOpen} onOpenChange={setSkuOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <Search className="mr-2 h-4 w-4" />
                    {filters.sku.length > 0 
                      ? `${filters.sku.length} selected` 
                      : "Search SKUs"
                    }
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Search SKU..." />
                    <CommandList>
                      <CommandEmpty>No SKU found.</CommandEmpty>
                      <CommandGroup>
                        {filterOptions?.skus.map((sku) => (
                          <CommandItem
                            key={sku}
                            value={sku}
                            onSelect={() => {
                              const isSelected = filters.sku.includes(sku);
                              if (isSelected) {
                                handleFilterChange('sku', filters.sku.filter(s => s !== sku));
                              } else {
                                handleFilterChange('sku', [...filters.sku, sku]);
                              }
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                filters.sku.includes(sku) ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {sku}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>

        {/* Active Filters */}
        {getActiveFilterCount() > 0 && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
            {filters.category.map((category) => (
              <Badge key={`cat-${category}`} variant="secondary" className="gap-1">
                Category: {category}
                <X 
                  className="h-3 w-3 cursor-pointer" 
                  onClick={() => handleFilterChange('category', filters.category.filter(c => c !== category))}
                />
              </Badge>
            ))}
            {filters.priority.map((priority) => (
              <Badge key={`pri-${priority}`} variant="secondary" className="gap-1">
                Priority: {priority}
                <X 
                  className="h-3 w-3 cursor-pointer" 
                  onClick={() => handleFilterChange('priority', filters.priority.filter(p => p !== priority))}
                />
              </Badge>
            ))}
            {filters.sku.map((sku) => (
              <Badge key={`sku-${sku}`} variant="secondary" className="gap-1">
                SKU: {sku}
                <X 
                  className="h-3 w-3 cursor-pointer" 
                  onClick={() => handleFilterChange('sku', filters.sku.filter(s => s !== sku))}
                />
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}