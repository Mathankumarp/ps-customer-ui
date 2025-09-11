import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Download, Filter, ChevronDown, CalendarIcon, FileText, FileSpreadsheet } from 'lucide-react';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { dashboardApi } from '@/lib/api';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface SearchAndFiltersProps {
  onSearchChange?: (search: string) => void;
  onFiltersChange?: (filters: {
    categories: string[];
    subCategories: string[];
    productTypes: string[];
    currency?: string[]; // Make currency optional since we don't want to pass it by default
    dateRange?: { from: Date; to?: Date };
    search?: string; // Add search to the filter type
  }) => void;
  onClearPanelFilters?: () => void;
  className?: string;
  dashboardData?: any; // Add dashboard data for PDF generation
  currentFilters?: {
    categories: string[];
    subCategories: string[];
    productTypes: string[];
    currency?: string[];
    dateRange?: { from: Date; to?: Date };
    search?: string;
  };
  filterOptions?: {
    categories: string[];
    subCategories: string[];
    productTypes: string[];
    currencies: string[];
  };
}

export function SearchAndFilters({ onSearchChange, onFiltersChange, onClearPanelFilters, className, dashboardData, currentFilters, filterOptions: externalFilterOptions }: SearchAndFiltersProps) {
  const [searchValue, setSearchValue] = useState(currentFilters?.search || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(currentFilters?.categories || []);
  const [selectedSubCategories, setSelectedSubCategories] = useState<string[]>(currentFilters?.subCategories || []);
  const [selectedProductTypes, setSelectedProductTypes] = useState<string[]>(currentFilters?.productTypes || []);
  const [selectedCurrency, setSelectedCurrency] = useState<string | null>(currentFilters?.currency?.[0] || null);
  const [dateRange, setDateRange] = useState<{ from: Date; to?: Date } | undefined>(currentFilters?.dateRange);
  const [openFilter, setOpenFilter] = useState<string | null>(null);
  
  // Filter options state - use external if provided, otherwise empty
  const [filterOptions, setFilterOptions] = useState<{
    categories: string[];
    subCategories: string[];
    productTypes: string[];
    currencies: string[];
  }>(externalFilterOptions || {
    categories: [],
    subCategories: [],
    productTypes: [],
    currencies: []
  });
  
  // Update filter options when external options are provided
  useEffect(() => {
    if (externalFilterOptions) {
      console.log('📊 Using external filter options from Dashboard:', externalFilterOptions);
      setFilterOptions(externalFilterOptions);
    }
  }, [externalFilterOptions]);
  
  // Load filter options on component mount only if not provided externally
  useEffect(() => {
    if (!externalFilterOptions) {
      console.log('📊 No external filter options provided, fetching locally...');
      const loadFilterOptions = async () => {
        try {
          const options = await dashboardApi.getFilterOptions();
          setFilterOptions(options);
          
          // Set default currency to first option if no currency is currently selected
          if (!selectedCurrency && options.currencies && options.currencies.length > 0) {
            setSelectedCurrency(options.currencies[0]);
          }
        } catch (error) {
          console.error('Failed to load filter options:', error);
        }
      };
      
      loadFilterOptions();
    } else {
      console.log('📊 Using external filter options, skipping local fetch');
    }
  }, [externalFilterOptions, selectedCurrency]);

  // Add a ref to track if we're updating internally vs externally
  const isInternalUpdate = useRef(false);
  const prevCurrentFilters = useRef(currentFilters);
  const isInitialized = useRef(false);

  // Only sync with currentFilters on initial load or when externally controlled
  useEffect(() => {
    // Skip sync if this is an internal update (user is actively making changes)
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false;
      return;
    }

    // Only sync if currentFilters actually changed from external source
    if (currentFilters && JSON.stringify(currentFilters) !== JSON.stringify(prevCurrentFilters.current)) {
      console.log('🔄 External sync triggered - updating from currentFilters');
      
      setSearchValue(currentFilters.search || '');
      setSelectedCategories(currentFilters.categories || []);
      setSelectedSubCategories(currentFilters.subCategories || []);
      setSelectedProductTypes(currentFilters.productTypes || []);
      setSelectedCurrency(currentFilters.currency?.[0] || null);
      setDateRange(currentFilters.dateRange);
      
      prevCurrentFilters.current = currentFilters;
    }
  }, [currentFilters]);

  // Ensure currency is always selected - set to first option if none selected
  useEffect(() => {
    if (!selectedCurrency && filterOptions.currencies && filterOptions.currencies.length > 0) {
      console.log('📝 Setting default currency:', filterOptions.currencies[0]);
      setSelectedCurrency(filterOptions.currencies[0]);
    }
  }, [selectedCurrency, filterOptions.currencies]);

  const handleSearchChange = (value: string) => {
    isInternalUpdate.current = true; // Mark as internal update
    setSearchValue(value);
    // Don't trigger API call on change, only on apply
  };

  const handleFilterChange = (
    type: 'categories' | 'subCategories' | 'productTypes' | 'currency',
    value: string,
    checked: boolean
  ) => {
    isInternalUpdate.current = true; // Mark as internal update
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
        // Ensure currency is always set to a valid value
        if (value && filterOptions.currencies.includes(value)) {
          setSelectedCurrency(value);
        }
        break;
    }
  };

  const handleApplyFilters = () => {
    isInternalUpdate.current = true; // Mark as internal update
    const safeDateRange =
      dateRange?.from
        ? { from: dateRange.from, to: dateRange?.to }
        : undefined;

    // Ensure currency is always selected before applying filters
    const currencyToApply = selectedCurrency || (filterOptions.currencies && filterOptions.currencies.length > 0 ? filterOptions.currencies[0] : null);
    
    if (!currencyToApply) {
      console.warn('No currency selected, cannot apply filters');
      return;
    }

    // Update search term first
    onSearchChange?.(searchValue);
    
    // Pass search value along with filters to ensure it's included in params
    onFiltersChange?.({
      categories: selectedCategories,
      subCategories: selectedSubCategories,
      productTypes: selectedProductTypes,
      currency: [currencyToApply],
      dateRange: safeDateRange,
      search: searchValue, // Include search value directly in filters
    });
  };

  const handleClearAll = () => {
    // Check if there are any active filters to clear
    const hasActiveFilters = 
      searchValue.trim() !== '' ||
      selectedCategories.length > 0 ||
      selectedSubCategories.length > 0 ||
      selectedProductTypes.length > 0 ||
      dateRange !== undefined;
    
    console.log('Clear All clicked - hasActiveFilters:', hasActiveFilters, {
      searchValue: searchValue.trim(),
      selectedCategories: selectedCategories.length,
      selectedSubCategories: selectedSubCategories.length,
      selectedProductTypes: selectedProductTypes.length,
      dateRange: dateRange !== undefined
    });
    
    // Clear internal state immediately - no setTimeout needed
    setSearchValue('');
    setSelectedCategories([]);
    setSelectedSubCategories([]);
    setSelectedProductTypes([]);
    setDateRange(undefined);
    
    // Don't clear currency - keep the first option selected
    const defaultCurrency = filterOptions.currencies && filterOptions.currencies.length > 0 ? filterOptions.currencies[0] : null;
    setSelectedCurrency(defaultCurrency);
    
    // Reset the open filter state to ensure calendar closes
    setOpenFilter(null);
    
    // Only apply cleared filters to Dashboard if there were active filters
    // This prevents unnecessary API calls when no filters were active
    if (hasActiveFilters) {
      console.log('Clearing SearchAndFilters filters only');
      const clearedFilters = {
        categories: [],
        subCategories: [],
        productTypes: [],
        currency: [defaultCurrency || ''],
        dateRange: undefined,
        search: '',
      };
      
      // Update search term
      onSearchChange?.('');
      
      // Apply cleared filters to Dashboard - this will trigger ONE API call
      onFiltersChange?.(clearedFilters);
      
      // NOTE: Removed onClearPanelFilters?.() call - Clear All only clears SearchAndFilters filters
      // Panel filters (Issues and TACOS) are never cleared by this button
    } else {
      console.log('No active filters to clear, skipping API call');
    }
  };

  // Helper function to get total selected count for each filter type
  const getTotalSelectedCount = (type: 'categories' | 'subCategories' | 'productTypes' | 'currency') => {
    switch (type) {
      case 'categories':
        return selectedCategories.length;
      case 'subCategories':
        return selectedSubCategories.length;
      case 'productTypes':
        return selectedProductTypes.length;
      case 'currency':
        return selectedCurrency ? 1 : 0;
      default:
        return 0;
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
    selected: string[] | string; 
    type: 'categories' | 'subCategories' | 'productTypes' | 'currency';
  }) => {
    const count = getTotalSelectedCount(type);
    const isOpen = openFilter === type;
    const [tempSelected, setTempSelected] = useState<string[] | string>(selected);
    
    // Update temp selected when the actual selected changes
    React.useEffect(() => {
      setTempSelected(selected);
    }, [selected]);
    
    const handleTempFilterChange = (value: string, checked: boolean) => {
      if (type === 'currency') {
        // For currency, just set the selected value (single select)
        setTempSelected(value);
      } else {
        // For other filters, use multi-select logic
        const updatedSelection = checked 
          ? [...(tempSelected as string[]), value]
          : (tempSelected as string[]).filter(item => item !== value);
        setTempSelected(updatedSelection);
      }
    };
    
    const applyTempFilters = () => {
      // Apply the temp selections to actual state - NO API CALL
      switch (type) {
        case 'categories':
          setSelectedCategories(tempSelected as string[]);
          break;
        case 'subCategories':
          setSelectedSubCategories(tempSelected as string[]);
          break;
        case 'productTypes':
          setSelectedProductTypes(tempSelected as string[]);
          break;
        case 'currency':
          setSelectedCurrency(tempSelected as string);
          break;
      }
      setOpenFilter(null);
      
      // NO API call here - just update internal state
      // User needs to click "Apply" button to trigger API call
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
                  {type === 'currency' ? (
                    <input
                      type="radio"
                      id={`${type}-${option}`}
                      name={type}
                      checked={tempSelected === option}
                      onChange={() => handleTempFilterChange(option, true)}
                      className="h-4 w-4 accent-primary"
                    />
                  ) : (
                    <Checkbox
                      id={`${type}-${option}`}
                      checked={(tempSelected as string[]).includes(option)}
                      onCheckedChange={(checked) => {
                        handleTempFilterChange(option, !!checked);
                      }}
                    />
                  )}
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
              >
                Add to Selection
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
    const [tempDateRange, setTempDateRange] = useState<{ from: Date; to?: Date } | undefined>(dateRange);
    const [isSelecting, setIsSelecting] = useState(false);
    
    // Initialize calendar to show the first selected date or current month - only once
    React.useEffect(() => {
      if (dateRange?.from) {
        setCalendarDate(dateRange.from);
      } else {
        setCalendarDate(new Date());
      }
    }, []); // Empty dependency array - only run once
    
    // Update temp date range when the actual dateRange changes, but only if the popover is closed
    React.useEffect(() => {
      if (!isOpen && !isSelecting) {
        setTempDateRange(dateRange);
      }
    }, [dateRange, isOpen, isSelecting]);
    
    const applyTempDateRange = React.useCallback(() => {
      setIsSelecting(false);
      setDateRange(tempDateRange);
      setOpenFilter(null);
      
      // NO API call here - just update internal state
      // User needs to click "Apply" button to trigger API call
    }, [tempDateRange]);
    
    const cancelTempDateRange = React.useCallback(() => {
      setIsSelecting(false);
      setTempDateRange(dateRange); // Reset to original values
      setOpenFilter(null);
    }, [dateRange]);
    
    const handleDateSelect = React.useCallback((range: { from: Date; to?: Date } | undefined) => {
      setIsSelecting(true);
      // Use requestAnimationFrame to ensure smooth updates
      requestAnimationFrame(() => {
        setTempDateRange(range);
        setIsSelecting(false);
      });
    }, []);
    
    const handleClear = React.useCallback(() => {
      setIsSelecting(true);
      setTempDateRange(undefined);
      setCalendarDate(new Date());
      requestAnimationFrame(() => {
        setIsSelecting(false);
      });
    }, []);

    // Fix: Remove dateRange dependency to prevent recreation on every date change
    const handlePopoverChange = React.useCallback((open: boolean) => {
      if (open) {
        setOpenFilter('dateRange');
        setIsSelecting(false);
        // Set calendar to show the selected month or current month
        if (dateRange?.from) {
          setCalendarDate(dateRange.from);
        } else {
          setCalendarDate(new Date());
        }
        // Initialize temp date range to current values when opening
        setTempDateRange(dateRange);
      } else {
        setOpenFilter(null);
        setIsSelecting(false);
        // Reset temp date range to current values when closing
        setTempDateRange(dateRange);
      }
    }, []); // Remove dateRange dependency

    return (
      <Popover open={isOpen} onOpenChange={handlePopoverChange}>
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
              // Fix: Use a stable key to prevent unnecessary re-renders
              key="date-range-calendar"
              mode="range"
              selected={tempDateRange}
              onSelect={handleDateSelect}
              disabled={(date) => date > new Date()}
              month={calendarDate}
              onMonthChange={setCalendarDate}
              defaultMonth={calendarDate || (tempDateRange?.from) || new Date()}
              today={undefined}
              showOutsideDays={false}
              numberOfMonths={2}
              className="p-0"
            />
            <div className="flex items-center gap-2 mt-3 pt-3 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={handleClear}
              >
                Clear
              </Button>
              <Button
                size="sm"
                onClick={applyTempDateRange}
              >
                Add to Selection
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  };

  const downloadPDF = async () => {
    try {
      // Capture the dashboard visually
      const dashboardElement = document.querySelector('main') as HTMLElement;
      if (!dashboardElement) {
        console.error('Dashboard element not found');
        return;
      }

      // Create canvas from dashboard
      const canvas = await html2canvas(dashboardElement, {
        scale: 1,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: dashboardElement.scrollWidth,
        height: dashboardElement.scrollHeight,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      // Calculate image dimensions to fit page
      const imgWidth = pageWidth - 20; // 10mm margin on each side
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Add title page
      pdf.setFontSize(24);
      pdf.setTextColor(59, 130, 246); // Blue color
      pdf.text('Dashboard Report', pageWidth / 2, 40, { align: 'center' });
      
      pdf.setFontSize(12);
      pdf.setTextColor(0, 0, 0);
      pdf.text(`Generated on: ${format(new Date(), 'PPP')}`, pageWidth / 2, 55, { align: 'center' });
      
      // Add metrics summary
      let yPos = 80;
      if (dashboardData?.metrics) {
        pdf.setFontSize(16);
        pdf.setTextColor(34, 197, 94); // Green color
        pdf.text('Key Performance Metrics', 15, yPos);
        yPos += 15;
        
        dashboardData.metrics.forEach((metric: any) => {
          pdf.setFontSize(11);
          pdf.setTextColor(0, 0, 0);
          pdf.text(`• ${metric.title}: ${metric.value}`, 20, yPos);
          pdf.setTextColor(metric.trend > 0 ? 34 : 239, metric.trend > 0 ? 197 : 68, metric.trend > 0 ? 94 : 68);
          pdf.text(`(${metric.trend > 0 ? '+' : ''}${metric.trend}%)`, 120, yPos);
          yPos += 8;
        });
      }
      
      // Add new page for dashboard screenshot
      pdf.addPage();
      
      // Add dashboard screenshot
      if (imgHeight > pageHeight - 20) {
        // If image is too tall, split across multiple pages
        let remainingHeight = imgHeight;
        let sourceY = 0;
        
        while (remainingHeight > 0) {
          const currentPageHeight = Math.min(remainingHeight, pageHeight - 20);
          const sourceHeight = (currentPageHeight * canvas.height) / imgHeight;
          
          // Create a temporary canvas for this page section
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = canvas.width;
          tempCanvas.height = sourceHeight;
          const tempCtx = tempCanvas.getContext('2d');
          
          if (tempCtx) {
            tempCtx.drawImage(canvas, 0, sourceY, canvas.width, sourceHeight, 0, 0, canvas.width, sourceHeight);
            const tempImgData = tempCanvas.toDataURL('image/png');
            pdf.addImage(tempImgData, 'PNG', 10, 10, imgWidth, currentPageHeight);
          }
          
          remainingHeight -= currentPageHeight;
          sourceY += sourceHeight;
          
          if (remainingHeight > 0) {
            pdf.addPage();
          }
        }
      } else {
        pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      }
      
      pdf.save(`dashboard-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
    }
  };

  const downloadCSV = async () => {
    try {
      if (!dashboardData?.skuPerformance) {
        console.error('No SKU performance data available');
        return;
      }
      
      // Debug: Log the first row to see the actual data structure
      console.log('🔍 First SKU row data structure:', dashboardData.skuPerformance[0]);
      
      const headers = [
        'SKU',
        'Category', 
        'Sub Category',
        'Class',
        'Units Sold (C)',
        'Units Sold (L)',
        'Sales Velocity',
        'Revenue (C)',
        'Revenue (L)', 
        'Revenue (P)',
        'Ad Spend (C)',
        'Ad Spend (L)',
        'Ad Spend (P)',
        'ROAS (C)',
        'ROAS (L)',
        'ACOS (C)',
        'ACOS (L)',
        'TACOS (C)',
        'TACOS (L)'
      ];
      
      const csvContent = [
        headers.join(','),
        ...dashboardData.skuPerformance.map((row: any) => {
          // Helper function to safely extract numeric values
          const getValue = (obj: any, fallback = 0) => {
            if (typeof obj === 'number') return obj;
            if (typeof obj === 'object' && obj !== null) {
              return obj.current || obj.value || fallback;
            }
            return parseFloat(obj) || fallback;
          };

          // Enhanced helper function to get sales velocity - try ALL possible field names
          const getSalesVelocity = (row: any) => {
            // Debug: Log what we're trying to find
            console.log('🔍 Looking for sales velocity in row:', Object.keys(row));
            
            // Try all possible field name variations
            const possibleFields = [
              'salesVelocity',
              'sales_velocity', 
              'velocity',
              'salesVelocityUnits',
              'salesVelocityUnitsPerDay',
              'unitsPerDay',
              'units_per_day',
              'salesVelocityCurrent',
              'salesVelocityValue',
              'dailySales',
              'daily_sales'
            ];
            
            for (const field of possibleFields) {
              if (row[field] !== undefined && row[field] !== null) {
                console.log(`✅ Found sales velocity in field '${field}':`, row[field]);
                
                if (typeof row[field] === 'number') {
                  return `${row[field]} units/day`;
                }
                if (typeof row[field] === 'object' && row[field] !== null) {
                  const value = row[field].current || row[field].value || row[field].units;
                  if (value !== undefined) return `${value} units/day`;
                }
                if (typeof row[field] === 'string') {
                  const parsed = parseFloat(row[field]);
                  if (!isNaN(parsed)) return `${parsed} units/day`;
                }
              }
            }
            
            console.log('❌ No sales velocity found, returning 0');
            return '0 units/day';
          };

          return [
            `"${row.sku || ''}"`,
            `"${row.category || ''}"`,
            `"${row.subCategory || ''}"`,
            `"${row.class || ''}"`,
            getValue(row.unitsSold?.current),
            getValue(row.unitsSold?.last),
            getSalesVelocity(row),
            getValue(row.revenue?.current),
            getValue(row.revenue?.last),
            getValue(row.revenue?.projected),
            getValue(row.adSpend?.current),
            getValue(row.adSpend?.last),
            getValue(row.adSpend?.projected),
            getValue(row.roas?.current),
            getValue(row.roas?.last),
            getValue(row.acos?.current),
            getValue(row.acos?.last),
            getValue(row.tacos?.current),
            getValue(row.tacos?.last)
          ].join(',');
        })
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `sku-performance-${format(new Date(), 'yyyy-MM-dd')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Failed to generate CSV:', error);
    }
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
            selected={selectedCurrency || ''}
            type="currency"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button 
            onClick={handleApplyFilters}
            size="sm"
            className="h-9"
          >
            <Filter className="h-4 w-4 mr-1" />
            Apply
          </Button>
          
          <Button 
            variant="outline" 
            onClick={handleClearAll}
            size="sm"
            className="h-9"
          >
            <X className="h-4 w-4 mr-1" />
            Clear All
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9">
                <Download className="h-4 w-4 mr-1" />
                Download
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={downloadCSV}>
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Download CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
