import React, { useState, useEffect } from 'react';
import { Search, X, Download, Filter, ChevronDown, CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { dashboardApi } from '@/lib/api';

interface SearchAndFiltersProps {
  onSearchChange?: (search: string) => void;
  onFiltersChange?: (filters: {
    categories: string[];
    subCategories: string[];
    productTypes: string[];
    currency: string[];
    dateRange?: { from: Date; to?: Date };
  }) => void;
  className?: string;
}

export function SearchAndFilters({ onSearchChange, onFiltersChange, className }: SearchAndFiltersProps) {
  const [searchValue, setSearchValue] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedSubCategories, setSelectedSubCategories] = useState<string[]>([]);
  const [selectedProductTypes, setSelectedProductTypes] = useState<string[]>([]);
  const [selectedCurrency, setSelectedCurrency] = useState<string[]>(['INR']);
  const [dateRange, setDateRange] = useState<{ from: Date; to?: Date } | undefined>();
  const [openFilter, setOpenFilter] = useState<string | null>(null);
  
  // Filter options state
  const [filterOptions, setFilterOptions] = useState<{
    categories: string[];
    subCategories: string[];
    productTypes: string[];
    currencies: string[];
  }>({
    categories: [],
    subCategories: [],
    productTypes: [],
    currencies: []
  });
  
  // Load filter options on component mount
  useEffect(() => {
    const loadFilterOptions = async () => {
      try {
        const options = await dashboardApi.getFilterOptions();
        setFilterOptions(options);
      } catch (error) {
        console.error('Failed to load filter options:', error);
      }
    };
    
    loadFilterOptions();
  }, []);

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    onSearchChange?.(value);
  };

  const handleFilterChange = (
    type: 'categories' | 'subCategories' | 'productTypes' | 'currency',
    value: string,
    checked: boolean
  ) => {
    let updatedSelection: string[];
    
    switch (type) {
      case 'categories':
        updatedSelection = checked 
          ? [...selectedCategories, value]
          : selectedCategories.filter(item => item !== value);
        setSelectedCategories(updatedSelection);
        break;
      case 'subCategories':
        updatedSelection = checked 
          ? [...selectedSubCategories, value]
          : selectedSubCategories.filter(item => item !== value);
        setSelectedSubCategories(updatedSelection);
        break;
      case 'productTypes':
        updatedSelection = checked 
          ? [...selectedProductTypes, value]
          : selectedProductTypes.filter(item => item !== value);
        setSelectedProductTypes(updatedSelection);
        break;
      case 'currency':
        updatedSelection = checked 
          ? [...selectedCurrency, value]
          : selectedCurrency.filter(item => item !== value);
        setSelectedCurrency(updatedSelection);
        break;
    }
  };

  const handleApplyFilters = () => {
    onFiltersChange?.({
      categories: selectedCategories,
      subCategories: selectedSubCategories,
      productTypes: selectedProductTypes,
      currency: selectedCurrency,
      dateRange: dateRange,
    });
  };

  const handleClearAll = () => {
    setSearchValue('');
    setSelectedCategories([]);
    setSelectedSubCategories([]);
    setSelectedProductTypes([]);
    setSelectedCurrency(['INR']);
    setDateRange(undefined);
    
    onSearchChange?.('');
    onFiltersChange?.({
      categories: [],
      subCategories: [],
      productTypes: [],
      currency: ['INR'],
      dateRange: undefined,
    });
  };

  const getTotalSelectedCount = (type: 'categories' | 'subCategories' | 'productTypes' | 'currency') => {
    switch (type) {
      case 'categories': return selectedCategories.length;
      case 'subCategories': return selectedSubCategories.length;
      case 'productTypes': return selectedProductTypes.length;
      case 'currency': return selectedCurrency.filter(curr => curr !== 'INR').length;
      default: return 0;
    }
  };

  const FilterDropdown = ({ 
    title, 
    options, 
    selected, 
    type 
  }: { 
    title: string; 
    options: string[]; 
    selected: string[]; 
    type: 'categories' | 'subCategories' | 'productTypes' | 'currency';
  }) => {
    const count = getTotalSelectedCount(type);
    const isOpen = openFilter === type;
    const [tempSelected, setTempSelected] = useState<string[]>(selected);
    
    // Update temp selected when the actual selected changes
    React.useEffect(() => {
      setTempSelected(selected);
    }, [selected]);
    
    const handleTempFilterChange = (value: string, checked: boolean) => {
      const updatedSelection = checked 
        ? [...tempSelected, value]
        : tempSelected.filter(item => item !== value);
      setTempSelected(updatedSelection);
    };
    
    const applyTempFilters = () => {
      // Apply the temp selections to actual state
      switch (type) {
        case 'categories':
          setSelectedCategories(tempSelected);
          break;
        case 'subCategories':
          setSelectedSubCategories(tempSelected);
          break;
        case 'productTypes':
          setSelectedProductTypes(tempSelected);
          break;
        case 'currency':
          setSelectedCurrency(tempSelected);
          break;
      }
      setOpenFilter(null);
    };
    
    const cancelTempFilters = () => {
      setTempSelected(selected); // Reset to original values
      setOpenFilter(null);
    };
    
    return (
      <Popover open={isOpen} onOpenChange={(open) => {
        if (open) {
          setOpenFilter(type); // Close other filters and open this one
          setTempSelected(selected); // Reset temp to current values
        } else {
          setOpenFilter(null);
        }
      }}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="justify-between min-w-32 h-9">
            <span className="text-sm">{title}</span>
            <div className="flex items-center gap-1">
              {count > 0 && (
                <Badge variant="secondary" className="h-5 text-xs">
                  {count}
                </Badge>
              )}
              <ChevronDown className="h-3 w-3" />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-0" align="start">
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <Label className="text-sm font-medium">{title}</Label>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setOpenFilter(null)}
                className="h-6 w-6 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {options.map((option) => (
                <div key={option} className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    id={`${type}-${option}`}
                    checked={tempSelected.includes(option)}
                    onCheckedChange={(checked) => {
                      handleTempFilterChange(option, !!checked);
                    }}
                  />
                  <Label
                    htmlFor={`${type}-${option}`}
                    className="text-sm font-normal cursor-pointer flex-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {option}
                  </Label>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 mt-3 pt-3 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={cancelTempFilters}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={applyTempFilters}
                disabled
              >
                Apply
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  };

  const DateRangePicker = () => {
    const isOpen = openFilter === 'dateRange';
    const [calendarDate, setCalendarDate] = useState<Date | undefined>();
    
    // Initialize calendar to show the first selected date or current month
    React.useEffect(() => {
      if (dateRange?.from) {
        setCalendarDate(dateRange.from);
      }
    }, [dateRange?.from]);
    
    return (
      <Popover open={isOpen} onOpenChange={(open) => {
        if (open) {
          setOpenFilter('dateRange');
          // Set calendar to show the selected month or current month
          if (dateRange?.from) {
            setCalendarDate(dateRange.from);
          }
        } else {
          setOpenFilter(null);
        }
      }}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="justify-between min-w-48 h-9">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              <span className="text-sm">
                {dateRange?.from ? (
                  dateRange.to ? (
                    `${format(dateRange.from, "MMM dd")} - ${format(dateRange.to, "MMM dd")}`
                  ) : (
                    format(dateRange.from, "MMM dd, yyyy")
                  )
                ) : (
                  "Date Range"
                )}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {dateRange && (
                <Badge variant="secondary" className="h-5 text-xs">
                  1
                </Badge>
              )}
              <ChevronDown className="h-3 w-3" />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent 
          className="w-auto p-0" 
          align="start"
          side="bottom"
          sideOffset={5}
        >
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <Label className="text-sm font-medium">Date Range</Label>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setOpenFilter(null)}
                className="h-6 w-6 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
            <Calendar
              mode="range"
              selected={dateRange}
              onSelect={setDateRange}
              disabled={(date) => date > new Date()}
              month={calendarDate}
              onMonthChange={setCalendarDate}
              defaultMonth={calendarDate || (dateRange?.from) || new Date()}
              today={undefined}
              showOutsideDays={false}
              numberOfMonths={2}
              className="p-0"
            />
            <div className="flex items-center gap-2 mt-3 pt-3 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDateRange(undefined)}
                disabled
              >
                Clear
              </Button>
              <Button
                size="sm"
                disabled
                onClick={() => {
                  setOpenFilter(null);
                  handleApplyFilters();
                }}
              >
                Apply
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  };

  return (
    <div className={cn(
      "bg-background border rounded-lg p-4 shadow-sm",
      className
    )}>
      <div className="flex items-center gap-4 flex-wrap">
        {/* Search Input */}
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by SKU (comma-separated)..."
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10 h-9"
            disabled
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-2 flex-wrap">
          <DateRangePicker />
          
          <FilterDropdown
            title="Categories"
            options={filterOptions.categories}
            selected={selectedCategories}
            type="categories"
          />
          
          <FilterDropdown
            title="Sub Categories"
            options={filterOptions.subCategories}
            selected={selectedSubCategories}
            type="subCategories"
          />
          
          <FilterDropdown
            title="Product Types"
            options={filterOptions.productTypes}
            selected={selectedProductTypes}
            type="productTypes"
          />
          
          <FilterDropdown
            title="Currency"
            options={filterOptions.currencies}
            selected={selectedCurrency}
            type="currency"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button 
            onClick={handleApplyFilters}
            size="sm"
            className="h-9"
            disabled
          >
            <Filter className="h-4 w-4 mr-1" />
            Apply
          </Button>
          
          <Button 
            variant="outline" 
            onClick={handleClearAll}
            size="sm"
            className="h-9"
            disabled
          >
            <X className="h-4 w-4 mr-1" />
            Clear All
          </Button>
          
          <Button variant="outline" size="sm" className="h-9" disabled>
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}