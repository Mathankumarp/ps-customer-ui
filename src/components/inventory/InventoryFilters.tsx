import { useState } from "react";
import { Search, Filter, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { inventoryApi } from "@/lib/inventoryApi";
import { InventoryFilters as FilterTypes, InventoryFilterOptions } from "@/types/inventory";

interface InventoryFiltersProps {
  filters: FilterTypes;
  onFiltersChange: (filters: FilterTypes) => void;
  filterOptions?: InventoryFilterOptions;
  isLoading?: boolean;
}

export function InventoryFilters({ 
  filters, 
  onFiltersChange, 
  filterOptions,
  isLoading = false
}: InventoryFiltersProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [skuSearch, setSkuSearch] = useState("");
  const { toast } = useToast();

  const handleCategoryChange = (category: string, checked: boolean) => {
    const newCategories = checked 
      ? [...filters.category, category]
      : filters.category.filter(c => c !== category);
    
    onFiltersChange({
      ...filters,
      category: newCategories
    });
  };

  const handlePriorityChange = (priority: string, checked: boolean) => {
    const newPriorities = checked 
      ? [...filters.priority, priority]
      : filters.priority.filter(p => p !== priority);
    
    onFiltersChange({
      ...filters,
      priority: newPriorities
    });
  };

  const handleSkuSelect = (sku: string) => {
    if (!filters.sku.includes(sku)) {
      onFiltersChange({
        ...filters,
        sku: [...filters.sku, sku]
      });
    }
    setSkuSearch("");
  };

  const handleRemoveFilter = (filterType: keyof FilterTypes, value: string) => {
    const newFilters = { ...filters };
    newFilters[filterType] = filters[filterType].filter(item => item !== value);
    onFiltersChange(newFilters);
  };

  const handleClearAll = () => {
    onFiltersChange({
      category: [],
      priority: [],
      sku: []
    });
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const csvContent = await inventoryApi.exportToCsv(filters);
      
      // Create and trigger download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `inventory_recommendations_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Export Successful",
        description: "Inventory recommendations have been exported to CSV.",
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: "Export Failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsExporting(false);
    }
  };

  const getTotalActiveFilters = () => {
    return filters.category.length + filters.priority.length + filters.sku.length;
  };

  const filteredSkus = filterOptions?.skus.filter(sku => 
    sku.toLowerCase().includes(skuSearch.toLowerCase()) && !filters.sku.includes(sku)
  ) || [];

  return (
    <div className="space-y-4">
      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Category Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              className="h-9 border-dashed"
              disabled={isLoading}
            >
              <Filter className="mr-2 h-4 w-4" />
              Category
              {filters.category.length > 0 && (
                <Badge variant="secondary" className="ml-2 h-5 px-2 text-xs">
                  {filters.category.length}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-0" align="start">
            <div className="p-4 space-y-3">
              <div className="text-sm font-medium">Categories</div>
              <div className="space-y-3">
                {filterOptions?.categories.map((category) => (
                  <div key={category} className="flex items-center space-x-2">
                    <Checkbox
                      id={`category-${category}`}
                      checked={filters.category.includes(category)}
                      onCheckedChange={(checked) => handleCategoryChange(category, !!checked)}
                    />
                    <Label 
                      htmlFor={`category-${category}`}
                      className="text-sm cursor-pointer"
                    >
                      {category}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Priority Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              className="h-9 border-dashed"
              disabled={isLoading}
            >
              <Filter className="mr-2 h-4 w-4" />
              Priority
              {filters.priority.length > 0 && (
                <Badge variant="secondary" className="ml-2 h-5 px-2 text-xs">
                  {filters.priority.length}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-0" align="start">
            <div className="p-4 space-y-3">
              <div className="text-sm font-medium">Priority</div>
              <div className="space-y-3">
                {filterOptions?.priorities.map((priority) => (
                  <div key={priority} className="flex items-center space-x-2">
                    <Checkbox
                      id={`priority-${priority}`}
                      checked={filters.priority.includes(priority)}
                      onCheckedChange={(checked) => handlePriorityChange(priority, !!checked)}
                    />
                    <Label 
                      htmlFor={`priority-${priority}`}
                      className="text-sm cursor-pointer"
                    >
                      {priority}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* SKU Filter with Search */}
        <Popover>
          <PopoverTrigger asChild>
            <Button 
              variant="outline" 
              className="h-9 border-dashed"
              disabled={isLoading}
            >
              <Search className="mr-2 h-4 w-4" />
              SKU
              {filters.sku.length > 0 && (
                <Badge variant="secondary" className="ml-2 h-5 px-2 text-xs">
                  {filters.sku.length}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-0" align="start">
            <div className="p-4 space-y-3">
              <div className="text-sm font-medium">SKU</div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search SKUs..."
                  value={skuSearch}
                  onChange={(e) => setSkuSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="max-h-32 overflow-y-auto space-y-2">
                {filteredSkus.map((sku) => (
                  <div 
                    key={sku}
                    className="flex items-center justify-between p-2 hover:bg-muted rounded cursor-pointer"
                    onClick={() => handleSkuSelect(sku)}
                  >
                    <span className="text-sm">{sku}</span>
                  </div>
                ))}
                {skuSearch && filteredSkus.length === 0 && (
                  <div className="text-sm text-muted-foreground p-2">No SKUs found</div>
                )}
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* Export CSV Button */}
        <Button
          onClick={handleExportCsv}
          disabled={isExporting || isLoading}
          variant="outline"
          className="h-9"
        >
          <Download className="mr-2 h-4 w-4" />
          {isExporting ? "Exporting..." : "Export CSV"}
        </Button>

        {/* Clear All Button */}
        {getTotalActiveFilters() > 0 && (
          <Button
            onClick={handleClearAll}
            variant="ghost"
            className="h-9 text-muted-foreground"
          >
            Clear all
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {getTotalActiveFilters() > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Active filters:</span>
          
          {/* Category badges */}
          {filters.category.map((category) => (
            <Badge 
              key={`category-${category}`} 
              variant="secondary" 
              className="text-xs"
            >
              Category: {category}
              <button
                onClick={() => handleRemoveFilter('category', category)}
                className="ml-2 hover:text-destructive"
              >
                ×
              </button>
            </Badge>
          ))}

          {/* Priority badges */}
          {filters.priority.map((priority) => (
            <Badge 
              key={`priority-${priority}`} 
              variant="secondary" 
              className="text-xs"
            >
              Priority: {priority}
              <button
                onClick={() => handleRemoveFilter('priority', priority)}
                className="ml-2 hover:text-destructive"
              >
                ×
              </button>
            </Badge>
          ))}

          {/* SKU badges */}
          {filters.sku.map((sku) => (
            <Badge 
              key={`sku-${sku}`} 
              variant="secondary" 
              className="text-xs"
            >
              SKU: {sku}
              <button
                onClick={() => handleRemoveFilter('sku', sku)}
                className="ml-2 hover:text-destructive"
              >
                ×
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}