import React from 'react';
import { X, Filter, Calendar, Package, Tag, DollarSign, AlertTriangle, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface FilterData {
  sku?: string[];
  dateRange?: { from: string; to: string };
  categories?: string[];
  subCategories?: string[];
  productTypes?: string[];
  currency?: string[];
  issueFilter?: string;
  tacosFilter?: string;
}

interface ActiveFiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterData;
  onRemoveFilter: (filterType: 'search' | 'dateRange' | 'categories' | 'subCategories' | 'productTypes' | 'currency' | 'issueFilter' | 'tacosFilter', value?: string) => void;
  onUpdateFilters: () => void;
  hasPendingChanges: boolean;
}

const FilterIcon = ({ type, className }: { type: keyof FilterData; className?: string }) => {
  const iconMap = {
    sku: Package,
    dateRange: Calendar,
    categories: Tag,
    subCategories: Tag,
    productTypes: Package,
    currency: DollarSign,
    issueFilter: AlertTriangle,
    tacosFilter: TrendingUp,
  };
  
  const Icon = iconMap[type] || Tag;
  return <Icon className={className || "h-4 w-4"} />;
};

export function ActiveFiltersModal({ isOpen, onClose, filters, onRemoveFilter, onUpdateFilters, hasPendingChanges }: ActiveFiltersModalProps) {
  const hasActiveFilters = Object.values(filters).some(value => 
    value && (Array.isArray(value) ? value.length > 0 : value)
  );

  if (!hasActiveFilters) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-profit-yellow" />
              Active Filters
            </DialogTitle>
          </DialogHeader>
          <div className="text-center py-8">
            <Filter className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No active filters</p>
            <p className="text-sm text-muted-foreground">Apply some filters to see them here</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Filter className="h-6 w-6 text-profit-yellow" />
            Active Filters
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* SKU Filter */}
          {filters.sku && filters.sku.length > 0 && (
            <div className="flex items-start justify-between p-3 bg-gradient-to-r from-profit-yellow/10 to-profit-yellow/5 rounded-lg border border-profit-yellow/20">
              <div className="flex items-start gap-2 flex-1">
                <FilterIcon type="sku" className="text-profit-yellow mt-1" />
                <div>
                  <p className="font-semibold text-sm text-foreground mb-1">SKU</p>
                  <div className="flex flex-wrap gap-1">
                    {filters.sku.map((sku, index) => (
                      <div key={index} className="flex items-center gap-1">
                        <Badge variant="secondary" className="text-xs">
                          {sku}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveFilter('search', sku)}
                          className="h-4 w-4 p-0 hover:bg-profit-yellow/20 -ml-1"
                        >
                          <X className="h-2 w-2" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemoveFilter('search')}
                className="h-6 w-6 p-0 hover:bg-profit-yellow/20"
                title="Remove all SKU filters"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          )}

          {/* Date Range Filter */}
          {filters.dateRange && (
            <div className="flex items-start justify-between p-3 bg-gradient-to-r from-profit-blue/10 to-profit-blue/5 rounded-lg border border-profit-blue/20">
              <div className="flex items-start gap-2 flex-1">
                <FilterIcon type="dateRange" className="text-profit-blue mt-1" />
                <div>
                  <p className="font-semibold text-sm text-foreground mb-1">Date Range</p>
                  <p className="text-sm text-muted-foreground">
                    {filters.dateRange.from} to {filters.dateRange.to}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemoveFilter('dateRange')}
                className="h-6 w-6 p-0 hover:bg-profit-blue/20"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          )}

          {/* Categories Filter */}
          {filters.categories && filters.categories.length > 0 && (
            <div className="flex items-start justify-between p-3 bg-gradient-to-r from-profit-green/10 to-profit-green/5 rounded-lg border border-profit-green/20">
              <div className="flex items-start gap-2 flex-1">
                <FilterIcon type="categories" className="text-profit-green mt-1" />
                <div>
                  <p className="font-semibold text-sm text-foreground mb-1">Categories</p>
                  <div className="flex flex-wrap gap-1">
                    {filters.categories.map((category, index) => (
                      <div key={index} className="flex items-center gap-1">
                        <Badge variant="secondary" className="text-xs">
                          {category}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveFilter('categories', category)}
                          className="h-4 w-4 p-0 hover:bg-profit-green/20 -ml-1"
                        >
                          <X className="h-2 w-2" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemoveFilter('categories')}
                className="h-6 w-6 p-0 hover:bg-profit-green/20"
                title="Remove all category filters"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          )}

          {/* Sub Categories Filter */}
          {filters.subCategories && filters.subCategories.length > 0 && (
            <div className="flex items-start justify-between p-3 bg-gradient-to-r from-profit-purple/10 to-profit-purple/5 rounded-lg border border-profit-purple/20">
              <div className="flex items-start gap-2 flex-1">
                <FilterIcon type="subCategories" className="text-profit-purple mt-1" />
                <div>
                  <p className="font-semibold text-sm text-foreground mb-1">Sub Categories</p>
                  <div className="flex flex-wrap gap-1">
                    {filters.subCategories.map((subCategory, index) => (
                      <div key={index} className="flex items-center gap-1">
                        <Badge variant="secondary" className="text-xs">
                          {subCategory}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveFilter('subCategories', subCategory)}
                          className="h-4 w-4 p-0 hover:bg-profit-purple/20 -ml-1"
                        >
                          <X className="h-2 w-2" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemoveFilter('subCategories')}
                className="h-6 w-6 p-0 hover:bg-profit-purple/20"
                title="Remove all sub-category filters"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          )}

          {/* Product Types Filter */}
          {filters.productTypes && filters.productTypes.length > 0 && (
            <div className="flex items-start justify-between p-3 bg-gradient-to-r from-profit-orange/10 to-profit-orange/5 rounded-lg border border-profit-orange/20">
              <div className="flex items-start gap-2 flex-1">
                <FilterIcon type="productTypes" className="text-profit-orange mt-1" />
                <div>
                  <p className="font-semibold text-sm text-foreground mb-1">Product Types</p>
                  <div className="flex flex-wrap gap-1">
                    {filters.productTypes.map((type, index) => (
                      <div key={index} className="flex items-center gap-1">
                        <Badge variant="secondary" className="text-xs">
                          {type}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveFilter('productTypes', type)}
                          className="h-4 w-4 p-0 hover:bg-profit-orange/20 -ml-1"
                        >
                          <X className="h-2 w-2" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemoveFilter('productTypes')}
                className="h-6 w-6 p-0 hover:bg-profit-orange/20"
                title="Remove all product type filters"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          )}

          {/* Currency Filter */}
          {filters.currency && filters.currency.length > 0 && (
            <div className="flex items-start justify-between p-3 bg-gradient-to-r from-emerald-500/10 to-emerald-500/5 rounded-lg border border-emerald-500/20">
              <div className="flex items-start gap-2 flex-1">
                <FilterIcon type="currency" className="text-emerald-500 mt-1" />
                <div>
                  <p className="font-semibold text-sm text-foreground mb-1">Currency</p>
                  <div className="flex flex-wrap gap-1">
                    {filters.currency.map((curr, index) => (
                      <div key={index} className="flex items-center gap-1">
                        <Badge variant="secondary" className="text-xs">
                          {curr}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemoveFilter('currency', curr)}
                          className="h-4 w-4 p-0 hover:bg-emerald-500/20 -ml-1"
                        >
                          <X className="h-2 w-2" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemoveFilter('currency')}
                className="h-6 w-6 p-0 hover:bg-emerald-500/20"
                title="Remove all currency filters"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          )}

          {/* Issue Filter */}
          {filters.issueFilter && (
            <div className="flex items-start justify-between p-3 bg-gradient-to-r from-red-500/10 to-red-500/5 rounded-lg border border-red-500/20">
              <div className="flex items-start gap-2 flex-1">
                <FilterIcon type="issueFilter" className="text-red-500 mt-1" />
                <div>
                  <p className="font-semibold text-sm text-foreground mb-1">Issue Filter</p>
                  <Badge variant="secondary" className="text-xs">
                    {filters.issueFilter}
                  </Badge>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemoveFilter('issueFilter')}
                className="h-6 w-6 p-0 hover:bg-red-500/20"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          )}

          {/* TACOS Filter */}
          {filters.tacosFilter && (
            <div className="flex items-start justify-between p-3 bg-gradient-to-r from-amber-500/10 to-amber-500/5 rounded-lg border border-amber-500/20">
              <div className="flex items-start gap-2 flex-1">
                <FilterIcon type="tacosFilter" className="text-amber-500 mt-1" />
                <div>
                  <p className="font-semibold text-sm text-foreground mb-1">TACOS Filter</p>
                  <Badge variant="secondary" className="text-xs">
                    {filters.tacosFilter}
                  </Badge>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemoveFilter('tacosFilter')}
                className="h-6 w-6 p-0 hover:bg-amber-500/20"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            {hasPendingChanges && (
              <span className="flex items-center gap-2 text-amber-600">
                <AlertTriangle className="h-4 w-4" />
                You have pending filter changes
              </span>
            )}
          </div>
          <div className="flex gap-2">
            {hasPendingChanges && (
              <Button 
                onClick={onUpdateFilters}
                className="bg-profit-yellow hover:bg-profit-yellow/90 text-[#1A2B3C]"
              >
                Update Filters
              </Button>
            )}
            <Button onClick={onClose} variant="outline">
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
} 