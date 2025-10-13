import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Package, Target, Zap, Search, X, Check, ChevronsUpDown, RefreshCw, BarChart3, ArrowUpDown, CalendarIcon,Download } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { SortableHeader } from '@/components/ui/sortable-header';
import { useSorting } from '@/hooks/useSorting';
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { dashboardApi } from '@/lib/api';
import Pagination from '@/components/ui/pagination';
import { exportToCSV } from '@/lib/exportUtils';

// Enhanced metric interface for CEO dashboard
interface CEOMetric {
  title: string;
  current: string;
  last: string;
  change: string;
  changeType: {
    arrow: 'up' | 'down';
    arrowColor: 'green' | 'red' | 'blue' | 'orange' | 'purple';
  };
  icon: React.ReactNode;
}

// Sortable table component with pagination
interface SortableTableProps {
  title: string;
  description: string;
  data: any[];
  columns: Array<{
    key: string;
    label: string;
    render?: (value: any, item: any) => React.ReactNode;
    className?: string;
  }>;
  itemsPerPage?: number;
}

function SortableTable({ title, description, data, columns, itemsPerPage = 10 }: SortableTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const { sortedData, sortConfig, handleSort } = useSorting(data, '', null);

  // Calculate pagination
  const totalItems = sortedData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = sortedData.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    
    // Auto-scroll to table when pagination changes (only for user interaction)
    setTimeout(() => {
      const tableElement = document.querySelector(`[data-table-title="${title}"]`);
      if (tableElement) {
        tableElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start',
          inline: 'nearest'
        });
      }
    }, 100);
  };

  // Reset to first page when data changes
  useEffect(() => {
    setCurrentPage(1);
  }, [data]);

  return (
    <Card className="col-span-full" data-table-title={title}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-lg border border-border">
          <Table className="table-fixed w-full">
            <TableHeader>
              <TableRow className="bg-muted/50">
                {columns.map((column) => (
                  <SortableHeader
                    key={column.key}
                    sortKey={column.key}
                    currentSortKey={sortConfig.key}
                    sortDirection={sortConfig.direction}
                    onSort={handleSort}
                    className={`${column.className} break-words`}
                  >
                    {column.label}
                  </SortableHeader>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.map((item, index) => (
                <TableRow key={startIndex + index} className="hover:bg-muted/30 transition-colors">
                  {columns.map((column) => (
                    <TableCell key={column.key} className={`${column.className} break-words overflow-hidden`}>
                      {column.render ? column.render(item[column.key], item) : item[column.key]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        {/* Pagination */}
        <Pagination
          total={totalItems}
          current={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={handlePageChange}
        />
      </CardContent>
    </Card>
  );
}

export default function CEODashboard() {
  // Color mapping for metric change types
  const colorMap: Record<string, string> = {
    green: "bg-profit-green/20 text-profit-green border-profit-green/30",
    red: "bg-profit-red/20 text-profit-red border-profit-red/30",
    blue: "bg-profit-blue/20 text-profit-blue border-profit-blue/30",
    orange: "bg-profit-orange/20 text-profit-orange border-profit-orange/30",
    purple: "bg-profit-purple/20 text-profit-purple border-profit-purple/30",
  };

  const [selectedTimeframe, setSelectedTimeframe] = useState('thismonth');
  const [productSegment, setProductSegment] = useState('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('ceo-dashboard');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // API data states
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [filterOptions, setFilterOptions] = useState<any>(null);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isLoadingFilters, setIsLoadingFilters] = useState(true);
  const [apiError, setApiError] = useState(false);
  
  // Refs to prevent duplicate API calls
  const isInitialLoad = useRef(true);
  const lastFiltersRef = useRef<string>('');
  const lastCurrencyRef = useRef<string>('');
  
  // Currency states
  const [availableCurrencies, setAvailableCurrencies] = useState<string[]>([]);
  const [currency, setCurrency] = useState("");
  const [currencySelected, setCurrencySelected] = useState(false);
  
  // Smart filter states
  const [productType, setProductType] = useState("All Types");
  const [category, setCategory] = useState("All Categories");
  const [subCategory, setSubCategory] = useState("All Sub Categories");
  const [classFilter, setClassFilter] = useState("All Classes");
  const [subClass, setSubClass] = useState("All Sub Classes");
  const [sku, setSku] = useState("All SKUs");
  const [searchTerm, setSearchTerm] = useState("");
  const [customDateRange, setCustomDateRange] = useState<DateRange | undefined>({
    from: new Date(2024, 0, 1), // Jan 1, 2024
    to: new Date(), // Today
  });
  const [customDate, setCustomDate] = useState<Date | undefined>(undefined);
  const [dateRangeStart, setDateRangeStart] = useState<Date | undefined>(undefined);
  const [dateRangeEnd, setDateRangeEnd] = useState<Date | undefined>(undefined);
  const [tempDateRangeStart, setTempDateRangeStart] = useState<Date | undefined>(undefined);
  const [tempDateRangeEnd, setTempDateRangeEnd] = useState<Date | undefined>(undefined);
  const [dateRangeApplied, setDateRangeApplied] = useState(false);
  
  // Financial trends view state
  const [trendsView, setTrendsView] = useState<'daily' | 'weekly'>('daily');
  
  // Financial trends display mode state
  const [trendsDisplayMode, setTrendsDisplayMode] = useState<'trends' | 'table'>('trends');
  
  // Units sold trends view state
  const [unitsSoldView, setUnitsSoldView] = useState<'daily' | 'weekly'>('daily');
  
  // Chart resize trigger for smooth sidebar transitions
  const [chartKey, setChartKey] = useState(0);
  
  // Date range apply trigger to force API calls on reapply
  const [dateRangeApplyTrigger, setDateRangeApplyTrigger] = useState(0);
  
  // Popover states for smart filters
  const [productTypeOpen, setProductTypeOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [subCategoryOpen, setSubCategoryOpen] = useState(false);
  const [classOpen, setClassOpen] = useState(false);
  const [subClassOpen, setSubClassOpen] = useState(false);
  const [skuOpen, setSkuOpen] = useState(false);
  const [dateRangeOpen, setDateRangeOpen] = useState(false);
  const [customDateOpen, setCustomDateOpen] = useState(false);
  
  // Filter options - only use API data, no mock fallback
  const currentFilterOptions = filterOptions || {
    productTypes: ['All Types'],
    categories: ['All Categories'],
    subCategories: ['All Sub Categories'],
    classes: ['All Classes'],
    subClasses: ['All Sub Classes'],
    skus: ['All SKUs'],
    timeframes: ['Last 7 Days', 'Last 30 Days', 'Last 3 Months', 'Custom']
  };
  
  const { toast } = useToast();

  // Load dashboard currencies
  const loadDashboardCurrencies = async () => {
    try {
      const response = await dashboardApi.getDashboardCurrency();
      
      if (response.currencies && response.currencies.length > 0) {
        setAvailableCurrencies(response.currencies);
        if (response.defaultCurrency) {
          setCurrency(response.defaultCurrency);
          setCurrencySelected(true);
        }
      } else {
        setAvailableCurrencies([]);
        setCurrency("");
        setCurrencySelected(false);
      }
    } catch (error) {
      setAvailableCurrencies([]);
      setCurrency("");
      setCurrencySelected(false);
    }
  };

  // API data fetching functions
  const fetchDashboardData = async (filters?: any) => {
    try {
      setIsLoadingData(true);
      setApiError(false);
      
      // Add currency to filters if available
      const filtersWithCurrency = {
        ...filters,
        currency: currency ? currency.toLowerCase() : undefined
      };
      
      const response = await dashboardApi.getCEODashboardData(filtersWithCurrency);
      
      if (response.success && response.data) {
        setDashboardData({
          ...response.data,
          isLiveData: true
        });
        console.log('Performance tables data:', {
          skuData: response.data.performanceTables?.skuData?.length || 0,
          categoryData: response.data.performanceTables?.categoryData?.length || 0,
          subCategoryData: response.data.performanceTables?.subCategoryData?.length || 0,
          classData: response.data.performanceTables?.classData?.length || 0,
          subclassData: response.data.performanceTables?.subclassData?.length || 0
        });
      } else {
        throw new Error(response.message || 'Failed to fetch dashboard data');
      }
    } catch (error) {
      setApiError(true);
      
      // Show error toast and set dashboard data to null
      toast({
        title: "API Unavailable",
        description: "Unable to load dashboard data. Please try again later.",
        variant: "destructive",
      });
      
      // Set dashboard data to null when API fails
      setDashboardData(null);
    } finally {
      setIsLoadingData(false);
    }
  };

  const fetchFilterOptions = async (filters?: any) => {
   setIsLoadingFilters(true);
   try {
     // Build filter parameters for the API call
     const filterParams = {
       currency: currency?.toLowerCase(),
       ...filters
     };
     
     const response = await dashboardApi.getCEODashboardFilters(filterParams);
     
     if (response.success && response.data) {
       const mappedFilterOptions = {
         productTypes: ['All Types', ...(response.data.productType || [])],
         categories: ['All Categories', ...(response.data.categories || [])],
         subCategories: ['All Sub Categories', ...(response.data.subCategory || [])],
         classes: ['All Classes', ...(response.data.class || [])],
         subClasses: ['All Sub Classes', ...(response.data.subClass || [])],
         skus: ['All SKUs', ...(response.data.sku || [])],
         timeframes: [...(response.data.timeframe || ['Last 7 Days', 'Last 30 Days', 'Last 3 Months', 'Last 4 Months', 'Year-to-Date']), 'Custom']
       };
       setFilterOptions(mappedFilterOptions);
     } else {
       throw new Error(response.message || 'Failed to fetch filter options');
     }
   } catch (error) {
     toast({
       title: "Filter Options Unavailable",
       description: "Unable to load filter options. Please try again later.",
       variant: "destructive",
     });
     setFilterOptions(null);
   } finally {
     setIsLoadingFilters(false); // <--- ensure this always resets
   }
 };


  // Load data on component mount
  useEffect(() => {
    // Ensure page starts at top
    window.scrollTo(0, 0);
    loadDashboardCurrencies();
  }, []);

  // Load filter options after currency is selected
  useEffect(() => {
    if (currencySelected && currency) {
      // Check if this is the first time we're setting a currency or if currency changed
      if (lastCurrencyRef.current === '' || currency !== lastCurrencyRef.current) {
        lastCurrencyRef.current = currency;
        
        // Build current filters to send with filter options request
        const currentFilters = {
          timeframe: selectedTimeframe,
          ...(selectedTimeframe === 'custom' && dateRangeApplied && dateRangeStart && dateRangeEnd && {
            startDate: format(dateRangeStart, 'yyyy-MM-dd'),
            endDate: format(dateRangeEnd, 'yyyy-MM-dd')
          })
        };
        
        fetchFilterOptions(currentFilters);
      } else {
        console.log('⏭️ Currency unchanged, skipping filter options fetch');
      }
    }
  }, [currencySelected, currency, selectedTimeframe, dateRangeApplied, dateRangeStart, dateRangeEnd]);

  // Fetch dashboard data when filters change (only after initial load)
  useEffect(() => {
    console.log('🔍 Dashboard data useEffect triggered:', {
      isLoadingFilters,
      currencySelected,
      currency,
      hasFilterOptions: !!filterOptions,
      isInitialLoad: isInitialLoad.current
    });
    
    if (!isLoadingFilters && currencySelected && currency && filterOptions) {
      const currentFilters = {
        productType,
        category,
        subCategory,
        class: classFilter,
        subClass,
        sku,
        timeframe: selectedTimeframe,
        currency: currency,
        ...(selectedTimeframe === 'custom' && dateRangeApplied && dateRangeStart && dateRangeEnd && {
          startDate: format(dateRangeStart, 'yyyy-MM-dd'),
          endDate: format(dateRangeEnd, 'yyyy-MM-dd')
        })
      };
      
      if (selectedTimeframe === 'custom' && dateRangeApplied && dateRangeStart && dateRangeEnd) {
      }
      
      const filtersString = JSON.stringify(currentFilters);
      
      const shouldMakeApiCall = isInitialLoad.current || filtersString !== lastFiltersRef.current;
      const isCustomWithoutAppliedDateRange = selectedTimeframe === 'custom' && !dateRangeApplied;
      
      if (shouldMakeApiCall && !isCustomWithoutAppliedDateRange) {
        lastFiltersRef.current = filtersString;
        isInitialLoad.current = false;
        fetchDashboardData(currentFilters);
      } else {
        console.log('Skipping API call - filters and currency unchanged' + (isCustomWithoutAppliedDateRange ? ' (Custom selected without applied date range)' : ''));
      }
    } else {
      console.log('Conditions not met for dashboard data API call:', {
        isLoadingFilters,
        currencySelected,
        currency,
        hasFilterOptions: !!filterOptions
      });
    }
  }, [productType, category, subCategory, classFilter, subClass, sku, selectedTimeframe, customDate, dateRangeApplied, dateRangeApplyTrigger, isLoadingFilters, currencySelected, currency, filterOptions]);


  useEffect(() => {
    const timer = setTimeout(() => {
      setChartKey(prev => prev + 1);
    }, 600); 
    
    return () => clearTimeout(timer);
  }, [sidebarCollapsed]);

  // Handle currency change
  const handleCurrencyChange = (newCurrency: string) => {
    setCurrency(newCurrency);
    setCurrencySelected(true);
  };

  const formatCurrency = (value: number | string | null | undefined) => {
    // Handle invalid values
    if (value === null || value === undefined || value === '' || value === '-') {
      return '-';
    }
    
    // Convert to number if it's a string
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    // Check for invalid numbers
    if (isNaN(numValue) || !isFinite(numValue)) {
      return '-';
    }
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(numValue);
  };

  const formatNumber = (value: number | string | null | undefined) => {
    // Handle invalid values
    if (value === null || value === undefined || value === '' || value === '-') {
      return '-';
    }
    
    // Convert to number if it's a string
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    // Check for invalid numbers
    if (isNaN(numValue) || !isFinite(numValue)) {
      return '-';
    }
    
    return new Intl.NumberFormat('en-US').format(numValue);
  };

  const formatDecimal = (value: number | string | null | undefined) => {
    // Handle invalid values
    if (value === null || value === undefined || value === '' || value === '-') {
      return '-';
    }
    
    // Convert to number if it's a string
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    
    // Check for invalid numbers
    if (isNaN(numValue) || !isFinite(numValue)) {
      return '-';
    }
    
    return numValue.toFixed(2);
  };

  // Custom tooltip component for Monthly Financial Trends
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover border border-border rounded-lg p-4 shadow-lg backdrop-blur-sm">
          <p className="font-semibold text-foreground mb-3">{`${label}`}</p>
          <div className="space-y-2">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-sm font-medium text-foreground">{entry.name}</span>
                </div>
                <span className="text-sm font-semibold text-foreground">
                  {entry.name === 'Revenue' || entry.name === 'Profit' || entry.name === 'Ad Cost'
                    ? formatNumber(entry.value)
                    : entry.name === 'TACOS' 
                      ? `${formatNumber(entry.value)}%`
                      : entry.name === 'ROAS'
                        ? `${formatNumber(entry.value)}x`
                        : formatNumber(entry.value)
                  }
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom tooltip component for Units Sold by Channel
  const UnitsSoldTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover border border-border rounded-lg p-4 shadow-lg backdrop-blur-sm">
          <p className="font-semibold text-foreground mb-3">{`${label}`}</p>
          <div className="space-y-2">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-sm font-medium text-foreground">{entry.name}</span>
                </div>
                <span className="text-sm font-semibold text-foreground">
                  {formatNumber(entry.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  // Handle refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const currentFilters = {
        productType,
        category,
        subCategory,
        class: classFilter,
        subClass,
        sku,
        timeframe: selectedTimeframe,
        currency: currency,
        ...(selectedTimeframe === 'custom' && dateRangeApplied && dateRangeStart && dateRangeEnd && {
          startDate: format(dateRangeStart, 'yyyy-MM-dd'),
          endDate: format(dateRangeEnd, 'yyyy-MM-dd')
        })
      };
      
      // Debug log for custom date range in refresh
      if (selectedTimeframe === 'custom' && dateRangeApplied && dateRangeStart && dateRangeEnd) {
        console.log('Refresh: Custom timeframe selected with date range:', format(dateRangeStart, 'yyyy-MM-dd'), 'to', format(dateRangeEnd, 'yyyy-MM-dd'));
      }
      
      // Reset refs to force API calls
      isInitialLoad.current = true;
      lastFiltersRef.current = '';
      lastCurrencyRef.current = '';
      
      // Refresh in sequence: currency -> filters -> dashboard data
      await loadDashboardCurrencies();
      if (currency) {
        await fetchFilterOptions({
          timeframe: selectedTimeframe,
          ...(selectedTimeframe === 'custom' && dateRangeApplied && dateRangeStart && dateRangeEnd && {
            startDate: format(dateRangeStart, 'yyyy-MM-dd'),
            endDate: format(dateRangeEnd, 'yyyy-MM-dd')
          })
        });
        await fetchDashboardData(currentFilters);
      }
      
      toast({
        title: "Success",
        description: "CEO Dashboard data refreshed successfully!"
      });
    } catch (error) {
      toast({
        title: "Error", 
        description: "Failed to refresh data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  // Clear all filters
  const clearAllFilters = () => {
    setProductType("All Types");
    setCategory("All Categories");
    setSubCategory("All Sub Categories");
    setClassFilter("All Classes");
    setSubClass("All Sub Classes");
    setSku("All SKUs");
    setSearchTerm("");
    setSelectedTimeframe("thismonth");
    setCustomDateRange({
      from: new Date(2024, 0, 1),
      to: new Date(),
    });
    setCustomDate(undefined);
    setCustomDateOpen(false);
    setDateRangeStart(undefined);
    setDateRangeEnd(undefined);
    setTempDateRangeStart(undefined);
    setTempDateRangeEnd(undefined);
    setDateRangeApplied(false);
    setDateRangeOpen(false);
  };


  const handleExportCSV = async () => {
    try {
      if (!dashboardData) {
        toast({
          title: "No Data",
          description: "No data available to export.",
          variant: "destructive",
        });
        return;
      }

      // Prepare comprehensive data for CSV export
      const exportData = [];
      

      // Add SKU performance data
      if (dashboardData.performanceTables?.skuData) {
        dashboardData.performanceTables.skuData.forEach((sku: any) => {
          exportData.push({
            SKU: sku.sku,
            Revenue: sku.revenue,
            Ad_Cost: sku.adCost,
            Profit: sku.profit,
            Units_Sold: sku.unitsSold,
            Avg_Selling_Price: sku.avgSellingPrice,
            ACoS: sku.acos,
            RoAS: sku.roas,
            TACoS: sku.tacos
          });
        });
      }



      if (exportData.length === 0) {
        toast({
          title: "No Data",
          description: "No data available to export.",
          variant: "destructive",
        });
        return;
      }

      await exportToCSV(exportData, `ceo-dashboard${new Date().toISOString().split('T')[0]}.csv`);
      
      toast({
        title: "Export Successful",
        description: `CSV data exported successfully (${exportData.length} records)`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Column definitions for different tables
  const skuColumns = [
    { key: 'sku', label: 'SKU', className: 'font-medium w-32' },
    // { key: 'asin', label: 'ASIN', className: 'font-medium' },
    { key: 'revenue', label: 'Revenue', className: 'text-right w-24' },
    { key: 'adCost', label: 'Ad Cost', className: 'text-right w-24' },
    { key: 'profit', label: 'Profit', className: 'text-right w-24' },
    { key: 'unitsSold', label: 'Units Sold', render: (value: number) => formatNumber(value), className: 'text-right w-20' },
    { key: 'avgSellingPrice', label: 'Avg Selling Price', className: 'text-right w-28' },
    { key: 'acos', label: 'ACoS', render: (value: number) => `${value}`, className: 'text-right w-16' },
    { key: 'roas', label: 'RoAS', render: (value: number) => `${formatDecimal(value)}x`, className: 'text-right w-16' },
    { key: 'tacos', label: 'TACoS', render: (value: number) => `${value}`, className: 'text-right w-16' }
  ];

  const categoryColumns = [
    { key: 'category', label: 'Category', className: 'font-medium w-40' },
    { key: 'revenue', label: 'Revenue', className: 'text-right w-24' },
    { key: 'adCost', label: 'Ad Cost', className: 'text-right w-24' },
    { key: 'amazonFee', label: 'Amazon Fee', className: 'text-right w-20' },
    { key: 'cogs', label: 'COGS', className: 'text-right w-20' },
    { key: 'profit', label: 'Profit', className: 'text-right w-24' },
    { key: 'unitsSold', label: 'Units Sold', render: (value: number) => formatNumber(value), className: 'text-right w-20' },
    { key: 'avgSellingPrice', label: 'Avg Selling Price', className: 'text-right w-28' },
    { key: 'acos', label: 'ACoS', render: (value: number) => `${value}`, className: 'text-right w-16' },
    { key: 'roas', label: 'RoAS', render: (value: number) => `${formatDecimal(value)}x`, className: 'text-right w-16' },
    { key: 'tacos', label: 'TACoS', render: (value: number) => `${value}`, className: 'text-right w-16' }
  ];

  const subCategoryColumns = [
    { key: 'subCategory', label: 'Sub Category', className: 'font-medium w-40' },
    { key: 'revenue', label: 'Revenue', className: 'text-right w-24' },
    { key: 'adCost', label: 'Ad Cost', className: 'text-right w-24' },
    { key: 'amazonFee', label: 'Amazon Fee', className: 'text-right w-20' },
    { key: 'cogs', label: 'COGS', className: 'text-right w-20' },
    { key: 'profit', label: 'Profit', className: 'text-right w-24' },
    { key: 'unitsSold', label: 'Units Sold', render: (value: number) => formatNumber(value), className: 'text-right w-20' },
    { key: 'avgSellingPrice', label: 'Avg Selling Price', className: 'text-right w-28' },
    { key: 'acos', label: 'ACoS', render: (value: number) => `${value}`, className: 'text-right w-16' },
    { key: 'roas', label: 'RoAS', render: (value: number) => `${formatDecimal(value)}x`, className: 'text-right w-16' },
    { key: 'tacos', label: 'TACoS', render: (value: number) => `${value}`, className: 'text-right w-16' }
  ];

  const classColumns = [
    { key: 'class', label: 'Class', className: 'font-medium w-40' },
    { key: 'revenue', label: 'Revenue', className: 'text-right w-24' },
    { key: 'adCost', label: 'Ad Cost', className: 'text-right w-24' },
    { key: 'amazonFee', label: 'Amazon Fee', className: 'text-right w-20' },
    { key: 'cogs', label: 'COGS', className: 'text-right w-20' },
    { key: 'profit', label: 'Profit', className: 'text-right w-24' },
    { key: 'unitsSold', label: 'Units Sold', render: (value: number) => formatNumber(value), className: 'text-right w-20' },
    { key: 'avgSellingPrice', label: 'Avg Selling Price', className: 'text-right w-28' },
    { key: 'acos', label: 'ACoS', render: (value: number) => `${value}`, className: 'text-right w-16' },
    { key: 'roas', label: 'RoAS', render: (value: number) => `${formatDecimal(value)}x`, className: 'text-right w-16' },
    { key: 'tacos', label: 'TACoS', render: (value: number) => `${value}`, className: 'text-right w-16' }
  ];

  const subclassColumns = [
    { key: 'subclass', label: 'Subclass', className: 'font-medium w-40' },
    { key: 'revenue', label: 'Revenue', className: 'text-right w-24' },
    { key: 'adCost', label: 'Ad Cost', className: 'text-right w-24' },
    { key: 'amazonFee', label: 'Amazon Fee', className: 'text-right w-20' },
    { key: 'cogs', label: 'COGS', className: 'text-right w-20' },
    { key: 'profit', label: 'Profit', className: 'text-right w-24' },
    { key: 'unitsSold', label: 'Units Sold', render: (value: number) => formatNumber(value), className: 'text-right w-20' },
    { key: 'avgSellingPrice', label: 'Avg Selling Price', className: 'text-right w-28' },
    { key: 'acos', label: 'ACoS', render: (value: number) => `${value}`, className: 'text-right w-16' },
    { key: 'roas', label: 'RoAS', render: (value: number) => `${formatDecimal(value)}x`, className: 'text-right w-16' },
    { key: 'tacos', label: 'TACoS', render: (value: number) => `${value}`, className: 'text-right w-16' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header 
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      <Sidebar 
        isOpen={sidebarOpen}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main 
        className={`pt-14 transition-all duration-500 ease-in-out ${
          sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
        }`}
      >
        {/* Loading Overlay - Fixed position but only covers dashboard area */}
        {(isRefreshing || isLoadingData) && (
          <div 
            className={cn(
              "fixed top-14 bottom-0 right-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md",
              sidebarCollapsed ? "left-16" : "left-64"
            )}
          >
            <div className="bg-card rounded-xl p-8 shadow-2xl border border-border/50 flex flex-col items-center gap-4 min-w-[320px] animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="relative">
                <div className="h-16 w-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                <div className="absolute inset-2 h-12 w-12 border-4 border-transparent border-r-secondary rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
              </div>
              <div className="text-center">
                <h3 className="text-xl font-bold text-foreground mb-2">
                  {isRefreshing ? "Refreshing Data" : "Loading Dashboard"}
                </h3>
                <p className="text-sm text-muted-foreground max-w-[250px]">
                  {isRefreshing ? "Please wait while we update your CEO dashboard..." : "Loading your CEO dashboard data..."}
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="w-1 h-1 bg-primary rounded-full animate-pulse" />
                  {isRefreshing ? "Refreshing..." : "Loading..."}
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div className="p-4 lg:p-6">
          <div id="ceo-dashboard-content" className="max-w-[1800px] mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-primary to-foreground bg-clip-text text-transparent">CEO Dashboard</h1>
                <p className="text-muted-foreground flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Amazon Seller Performance Overview
                  {dashboardData && !apiError && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full dark:bg-green-900 dark:text-green-200">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                      Live Data
                    </span>
                  )}
                  {apiError && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full dark:bg-yellow-900 dark:text-yellow-200">
                      <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full" />
                      Offline Mode
                    </span>
                  )}
                </p>
              </div>
              
              {/* Action Buttons */}
              <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
                <Select value={currency} onValueChange={handleCurrencyChange} disabled={availableCurrencies.length === 0}>
                  <SelectTrigger className="w-20 sm:w-24 h-10 bg-card/80 backdrop-blur-sm border-primary/20 hover:border-primary/40 transition-colors duration-200">
                    <SelectValue placeholder={availableCurrencies.length === 0 ? "No Currency" : "Select"} />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCurrencies.length === 0 ? (
                      <div className="px-2 py-1.5 text-sm text-muted-foreground">
                        No Currency Available
                      </div>
                    ) : (
                      availableCurrencies.map(curr => (
                        <SelectItem key={curr} value={curr}>{curr}</SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                
                <Button 
                  variant="outline" 
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="h-10 bg-card/80 backdrop-blur-sm border-muted-foreground/30 hover:border-muted-foreground/50 hover:bg-muted/20 transition-all duration-200"
                >
                  <RefreshCw className={cn("h-4 w-4 mr-2", isRefreshing && "animate-spin")} />
                  {isRefreshing ? "Refreshing..." : "Refresh"}
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={handleExportCSV}
                  className="h-10 bg-card/80 backdrop-blur-sm border-muted-foreground/30 hover:border-muted-foreground/50 hover:bg-muted/20 transition-all duration-200"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>

            {/* Smart Filters */}
            <Card className="bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm border-0 shadow-xl">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 rounded-lg" />
              <CardHeader className="pb-4 relative">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
                      <Search className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-foreground">Smart Filters</CardTitle>
                      <CardDescription className="text-sm text-muted-foreground">Filter and analyze your business data</CardDescription>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    onClick={clearAllFilters}
                    className="h-8 text-sm text-muted-foreground hover:text-foreground">
                    <X className="h-4 w-4 mr-1" />
                    Clear All
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="relative">
                {/* First Row: Product Type, Category, Sub Category, Class */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1 mb-4">
                  <div className="group">
                    <label className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3 block flex items-center gap-2">
                      <div className="w-1 h-3 sm:h-4 bg-chart-1 rounded-full" />
                      Product Type
                    </label>
                    <Popover open={productTypeOpen} onOpenChange={setProductTypeOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={productTypeOpen}
                          className="h-10 sm:h-12 w-full justify-between bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg text-sm text-foreground"
                        >
                          {productType}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" side="bottom" align="start">
                        <Command className="max-h-60">
                          <CommandInput placeholder="Search product types..." />
                          <CommandList className="max-h-48 overflow-y-auto">
                            <CommandEmpty>No product type found.</CommandEmpty>
                            <CommandGroup>
                              {currentFilterOptions.productTypes.map((type) => (
                                <CommandItem
                                  key={type}
                                  value={type}
                                  onSelect={(currentValue) => {
                                    setProductType(currentValue === productType ? "All Types" : currentValue);
                                    setProductTypeOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      productType === type ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  {type}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="group">
                    <label className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3 block flex items-center gap-2">
                      <div className="w-1 h-3 sm:h-4 bg-chart-2 rounded-full" />
                      Category
                    </label>
                    <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={categoryOpen}
                          className="h-10 sm:h-12 w-full justify-between bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg text-sm text-foreground"
                        >
                          {category}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" side="bottom" align="start">
                        <Command className="max-h-60">
                          <CommandInput placeholder="Search categories..." />
                          <CommandList className="max-h-48 overflow-y-auto">
                            <CommandEmpty>No category found.</CommandEmpty>
                            <CommandGroup>
                              {currentFilterOptions.categories.map((cat) => (
                                <CommandItem
                                  key={cat}
                                  value={cat}
                                  onSelect={(currentValue) => {
                                    setCategory(currentValue === category ? "All Categories" : currentValue);
                                    setCategoryOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      category === cat ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  {cat}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="group">
                    <label className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3 block flex items-center gap-2">
                      <div className="w-1 h-3 sm:h-4 bg-chart-3 rounded-full" />
                      Sub Category
                    </label>
                    <Popover open={subCategoryOpen} onOpenChange={setSubCategoryOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={subCategoryOpen}
                          className="h-10 sm:h-12 w-full justify-between bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg text-sm text-foreground"
                        >
                          {subCategory}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" side="bottom" align="start">
                        <Command className="max-h-60">
                          <CommandInput placeholder="Search sub categories..." />
                          <CommandList className="max-h-48 overflow-y-auto">
                            <CommandEmpty>No sub category found.</CommandEmpty>
                            <CommandGroup>
                              {currentFilterOptions.subCategories.map((subCat) => (
                                <CommandItem
                                  key={subCat}
                                  value={subCat}
                                  onSelect={(currentValue) => {
                                    setSubCategory(currentValue === subCategory ? "All Sub Categories" : currentValue);
                                    setSubCategoryOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      subCategory === subCat ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  {subCat}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="group">
                    <label className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3 block flex items-center gap-2">
                      <div className="w-1 h-3 sm:h-4 bg-chart-4 rounded-full" />
                      Class
                    </label>
                    <Popover open={classOpen} onOpenChange={setClassOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={classOpen}
                          className="h-10 sm:h-12 w-full justify-between bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg text-sm text-foreground"
                        >
                          {classFilter}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" side="bottom" align="start">
                        <Command className="max-h-60">
                          <CommandInput placeholder="Search classes..." />
                          <CommandList className="max-h-48 overflow-y-auto">
                            <CommandEmpty>No class found.</CommandEmpty>
                            <CommandGroup>
                              {currentFilterOptions.classes.map((cls) => (
                                <CommandItem
                                  key={cls}
                                  value={cls}
                                  onSelect={(currentValue) => {
                                    setClassFilter(currentValue === classFilter ? "All Classes" : currentValue);
                                    setClassOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      classFilter === cls ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  {cls}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  </div>

                {/* Second Row: Sub-Class, SKU, Date Range */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1">
                  <div className="group">
                    <label className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3 block flex items-center gap-2">
                      <div className="w-1 h-3 sm:h-4 bg-chart-5 rounded-full" />
                      Sub-Class
                    </label>
                    <Popover open={subClassOpen} onOpenChange={setSubClassOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={subClassOpen}
                          className="h-10 sm:h-12 w-full justify-between bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg text-sm text-foreground"
                        >
                          {subClass}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" side="bottom" align="start">
                        <Command className="max-h-60">
                          <CommandInput placeholder="Search sub-classes..." />
                          <CommandList className="max-h-48 overflow-y-auto">
                            <CommandEmpty>No sub-class found.</CommandEmpty>
                            <CommandGroup>
                              {currentFilterOptions.subClasses.map((subCls) => (
                                <CommandItem
                                  key={subCls}
                                  value={subCls}
                                  onSelect={(currentValue) => {
                                    setSubClass(currentValue === subClass ? "All Sub Classes" : currentValue);
                                    setSubClassOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      subClass === subCls ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  {subCls}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div className="group">
                    <label className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3 block flex items-center gap-2">
                      <div className="w-1 h-3 sm:h-4 bg-secondary rounded-full" />
                      SKU
                    </label>
                    <Popover open={skuOpen} onOpenChange={setSkuOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={skuOpen}
                          className="h-10 sm:h-12 w-full justify-between bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg text-sm text-foreground"
                        >
                          {sku}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" side="bottom" align="start">
                        <Command className="max-h-60">
                          <CommandInput placeholder="Search SKUs..." />
                          <CommandList className="max-h-48 overflow-y-auto">
                            <CommandEmpty>No SKU found.</CommandEmpty>
                            <CommandGroup>
                              {currentFilterOptions.skus.map((skuItem) => (
                                <CommandItem
                                  key={skuItem}
                                  value={skuItem}
                                  onSelect={(currentValue) => {
                                    setSku(currentValue === sku ? "All SKUs" : currentValue);
                                    setSkuOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      sku === skuItem ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  {skuItem}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                </div>

                  <div className="group">
                    <label className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3 block flex items-center gap-2">
                      <div className="w-1 h-3 sm:h-4 bg-primary rounded-full" />
                      Date Range
                    </label>
                    <div className="space-y-2">
                      <Select value={selectedTimeframe} 
                      onValueChange={(value) => {
                        setSelectedTimeframe(value);
                        // Reset date range applied state when changing away from custom
                        if (value !== 'custom') {
                          setDateRangeApplied(false);
                        }
                      }}>
                        <SelectTrigger className="h-10 sm:h-12 bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg">
                          <SelectValue placeholder="Select date range" />
                        </SelectTrigger>
                      <SelectContent>
                        {currentFilterOptions.timeframes.map((timeframe) => (
                          <SelectItem key={timeframe} value={timeframe.toLowerCase().replace(/\s+/g, '').replace('-', '')}>
                            {timeframe}
                          </SelectItem>
                        ))}
                      </SelectContent>
                      </Select>
                    </div>
                  </div>
                      {/* Date Range appears when Custom is selected */}
                      {selectedTimeframe === 'custom' && (
                        <div className="group">
                            <label className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3 block flex items-center gap-2">
                              <div className="w-1 h-3 sm:h-4 bg-primary rounded-full" />
                              Custom Date Range 
                            </label>
                          <div className="space-y-2">
                           <Popover open={dateRangeOpen}  onOpenChange={(open) => {
                             setDateRangeOpen(open);
                             if (open) {
                               // Always start with no selection when opening
                               setTempDateRangeStart(undefined);
                               setTempDateRangeEnd(undefined);
                             } else {
                               // Clear temporary state when popover closes
                               setTempDateRangeStart(undefined);
                               setTempDateRangeEnd(undefined);
                             }
                           }}>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className="h-10 sm:h-12 w-full justify-start bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg text-sm text-left"
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dateRangeStart && dateRangeEnd ? (
                                  `${format(dateRangeStart, "MMM dd")} - ${format(dateRangeEnd, "MMM dd")}${dateRangeApplied ? ' ✓' : ''}`
                                ) : (
                                  "Pick a date range"
                                )}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <div className="flex">
                                <div className="relative">
                                  <Calendar
                                    mode="range"
                                    selected={
                                      (tempDateRangeStart && tempDateRangeEnd) ? {
                                        from: tempDateRangeStart,
                                        to: tempDateRangeEnd,
                                      } : tempDateRangeStart ? {
                                        from: tempDateRangeStart,
                                        to: undefined,
                                      } : undefined
                                    }
                                    classNames={{
                                      day_today: "text-foreground"
                                    }}
                                  onSelect={(range) => {
                                    // Handle range selection properly
                                    if (range?.from && range?.to) {
                                      // Complete range selected (both clicks done)
                                      setTempDateRangeStart(range.from);
                                      setTempDateRangeEnd(range.to);
                                    } else if (range?.from && !range?.to) {
                                      // Partial selection - first click sets 'from', second click sets 'to'
                                      setTempDateRangeStart(range.from);
                                      setTempDateRangeEnd(undefined);
                                    } else if (!range) {
                                      // Clear selection
                                      setTempDateRangeStart(undefined);
                                      setTempDateRangeEnd(undefined);
                                    }
                                  }}
                                  className="p-3"
                                />
                                </div>
                                <div className="flex flex-col justify-between p-3 border-l border-border">
                                  <div>
                                    <div className="flex items-center justify-between mb-2">
                                      <div className="text-sm font-medium">Apply Date Range</div>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0 hover:bg-muted"
                                        onClick={() => {
                                          setTempDateRangeStart(undefined);
                                          setTempDateRangeEnd(undefined);
                                          setDateRangeStart(undefined);
                                          setDateRangeEnd(undefined);
                                          setDateRangeApplied(false);
                                          setDateRangeOpen(false);
                                        }}
                                      >
                                        <X className="h-4 w-4" />
                                      </Button>
                                    </div>
                                    <div className="text-xs text-muted-foreground mb-3">
                                      Select the date range for filtering and click Apply
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        // Clear all date selections and close calendar
                                        setTempDateRangeStart(undefined);
                                        setTempDateRangeEnd(undefined);
                                        setDateRangeStart(undefined);
                                        setDateRangeEnd(undefined);
                                        setDateRangeApplied(false);
                                        setDateRangeOpen(false);
                                      }}
                                      className="h-8"
                                    >
                                      Cancel
                                    </Button>
                                    <Button
                                      size="sm"
                                      onClick={() => {
                                        // Only apply if we have valid temp dates
                                        if (tempDateRangeStart && tempDateRangeEnd) {
                                          setDateRangeStart(tempDateRangeStart);
                                          setDateRangeEnd(tempDateRangeEnd);
                                          setDateRangeApplied(true);
                                          setDateRangeOpen(false);
                                          // Clear temporary state
                                          setTempDateRangeStart(undefined);
                                          setTempDateRangeEnd(undefined);
                                          // Trigger API call by incrementing the trigger
                                          setDateRangeApplyTrigger(prev => prev + 1);
                                        }
                                      }}
                                      disabled={!tempDateRangeStart || !tempDateRangeEnd}
                                      className="h-8"
                                    >
                                      Apply
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </PopoverContent>
                         </Popover> 
                       </div>
                     </div>
                   )}
                 
                </div>
              </CardContent>
            </Card>

            {/* Only show dashboard content if we have live data */}
            {dashboardData?.isLiveData ? (
              <>
            {/* Enhanced Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4 lg:gap-6">
              {!dashboardData?.metrics && !isLoadingData ? (
                <div className="col-span-full flex items-center justify-center p-8">
                  <div className="text-center">
                    <div className="text-muted-foreground mb-2">No data available</div>
                    <div className="text-sm text-muted-foreground">Please check your API connection</div>
                  </div>
                </div>
              ) : (
                dashboardData?.metrics?.map((metric: any, index: number) => {
                const gradients = [
                  'from-primary/20 via-primary/10 to-primary/5',
                  'from-profit-green/20 via-profit-green/10 to-profit-green/5',
                  'from-profit-blue/20 via-profit-blue/10 to-profit-blue/5',
                  'from-secondary/20 via-secondary/10 to-secondary/5',
                  'from-profit-purple/20 via-profit-purple/10 to-profit-purple/5',
                  'from-profit-orange/20 via-profit-orange/10 to-profit-orange/5',
                  'from-profit-green/20 via-profit-green/10 to-profit-green/5',
                  'from-profit-orange/20 via-profit-orange/10 to-profit-orange/5'
                ];
                const iconColors = ['text-primary', 'text-profit-green', 'text-profit-blue', 'text-secondary', 'text-profit-purple', 'text-profit-orange', 'text-profit-green', 'text-profit-orange'];
                
                // Get icon based on metric title
                const getMetricIcon = (title: string) => {
                  const lowerTitle = title.toLowerCase().replace(/[^a-z0-9\s]/g, ''); 
                  
                  if (lowerTitle.includes('revenue')) return <DollarSign className="h-5 w-5" />;
                  if (lowerTitle.includes('expense')) return <TrendingDown className="h-5 w-5" />;
                  if (lowerTitle.includes('ad spend')) return <Target className="h-5 w-5" />;
                  if (lowerTitle.includes('profit')) return <TrendingUp className="h-5 w-5" />;
                  if (lowerTitle.includes('units sold')) return <Package className="h-5 w-5" />;
                  if (lowerTitle.includes('acos') || lowerTitle.includes('advertising cost')) return <BarChart3 className="h-5 w-5" />;
                  if (lowerTitle.includes('roas') || lowerTitle.includes('return on ad')) return <Zap className="h-5 w-5" />;
                  if (lowerTitle.includes('tacos') || lowerTitle.includes('total advertising cost')) return <ArrowUpDown className="h-5 w-5" />;
                  return <BarChart3 className="h-5 w-5" />; // Default icon
                };
                
                const metricIcon = getMetricIcon(metric.title);
                
                return (
                  <Card 
                    key={`${metric.title}-${index}`} 
                    className="group relative overflow-hidden bg-gradient-to-br from-card via-card to-card/60 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1"
                  >
                    <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50 group-hover:opacity-70 transition-opacity duration-300", gradients[index % gradients.length])} />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/10 via-transparent to-transparent" />
                    
                    <CardContent className="p-3 sm:p-4 relative z-10">
                      <div className="flex items-start justify-between mb-3">
                        <div className={cn("p-2 rounded-lg bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm border border-border/50 group-hover:scale-110 transition-transform duration-300", iconColors[index % iconColors.length])}>
                          {metricIcon}
                        </div>
                        {metric.change && (
                          <div className={cn(
                            "flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold backdrop-blur-sm border",
                            colorMap[metric.changeType.arrowColor] || "bg-muted/20 text-muted-foreground border-muted/30"
                          )}>
                            {metric.changeType.arrow === 'up' ? (
                              <TrendingUp className="h-3 w-3" />
                            ) : (
                              <TrendingDown className="h-3 w-3" />
                            )}
                            {metric.change}
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-3">
                        <h3 className="text-sm md:text-base font-bold text-muted-foreground tracking-wide">
                          {metric.title}
                        </h3>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground bg-background/60 px-1.5 py-0.5 rounded-md">
                              Current
                            </span>
                            <span className="text-lg font-black bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                              {metric.current}
                            </span>
                          </div>
                          {metric.last !== "-" && (
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-muted-foreground bg-background/40 px-1.5 py-0.5 rounded-md">
                                Previous
                              </span>
                              <span className="text-sm font-semibold text-muted-foreground">
                                {metric.last}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
              )}
            </div>

            {/* Charts Section - Enhanced Responsive Grid */}
            <div className="grid grid-cols-1 gap-6 transition-all duration-500 ease-in-out">
              <Card className="shadow-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-chart-1" />
                      <CardTitle>
                        {trendsView === 'daily' ? 'Daily Financial Trends' : 'Weekly Financial Trends'}
                  </CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex bg-muted rounded-lg p-1">
                        <Button
                          variant={trendsDisplayMode === 'trends' ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setTrendsDisplayMode('trends')}
                          className="h-7 px-3 text-xs"
                        >
                          Trends
                        </Button>
                        <Button
                          variant={trendsDisplayMode === 'table' ? 'default' : 'ghost'}
                          size="sm"
                          onClick={() => setTrendsDisplayMode('table')}
                          className="h-7 px-3 text-xs"
                        >
                          Table
                        </Button>
                      </div>
                      {trendsDisplayMode === 'trends' && (
                        <Select value={trendsView} onValueChange={(value: 'daily' | 'weekly') => setTrendsView(value)}>
                          <SelectTrigger className="w-32 h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </div>
                  <CardDescription>
                    {trendsDisplayMode === 'trends' 
                      ? `Revenue, profit, and ad cost trends by ${trendsView === 'daily' ? 'day' : 'week'}`
                      : `Financial data in table format by ${trendsView === 'daily' ? 'day' : 'week'}`
                    }
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const chartData = trendsView === 'weekly' 
                      ? dashboardData?.charts?.weeklyTrends 
                      : dashboardData?.charts?.monthlyTrends;
                    
                    if (!chartData || chartData.length === 0) {
                      return (
                        <div className="flex items-center justify-center h-[400px] text-muted-foreground">
                      <div className="text-center">
                        <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-sm">No {trendsView} trend data available</p>
                      </div>
                    </div>
                      );
                    }

                    // Table view
                    if (trendsDisplayMode === 'table') {
                      const monthlyData = dashboardData?.charts?.monthlyTableData || [];
                      
                      const metrics = [
                        { key: 'revenue', label: 'Revenue', formatter: (value: any) => value || '-' },
                        { key: 'unitsSold', label: 'Units Sold', formatter: (value: any) => value ? formatNumber(value) : '-' },
                        { key: 'adCost', label: 'Ad Cost', formatter: (value: any) => value || '-' },
                        { key: 'tacos', label: 'TACOS', formatter: (value: any) => value ? `${value}%` : '-' },
                        { key: 'acos', label: 'ACOS', formatter: (value: any) => value ? `${value}%` : '-' },
                        { key: 'roas', label: 'ROAS', formatter: (value: any) => value ? `${value}x` : '-' },
                        { key: 'unitsReturned', label: 'Units Returned', formatter: (value: any) => value ? formatNumber(value) : '-' },
                        { key: 'adRevenue', label: 'Ad Revenue', formatter: (value: any) => value || '-' },
                        { key: 'avgSellingPrice', label: 'Avg Selling Price', formatter: (value: any) => value || '-' }
                      ];

                      if (monthlyData.length === 0) {
                        return (
                          <div className="flex items-center justify-center h-[400px] text-muted-foreground">
                            <div className="text-center">
                              <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                              <p className="text-sm">No monthly table data available</p>
                            </div>
                          </div>
                        );
                      }

                      // Dynamic value getter that preserves original backend formatting
                      const getValue = (item: any, metricKey: string) => {
                        return item[metricKey];
                      };

                      // Single month layout (same table design as multiple months)
                      if (monthlyData.length === 1) {
                        const singleMonth = monthlyData[0];
                        
                        return (
                          <div className="overflow-x-auto">
                            <Table>
                              <TableHeader>
                                <TableRow className="bg-muted/50">
                                  <TableHead className="font-semibold w-40">Metric</TableHead>
                                  <TableHead className="text-right font-semibold min-w-24">
                                    {singleMonth.monthLabel || singleMonth.month}
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {metrics.map((metric) => (
                                  <TableRow key={metric.key} className="hover:bg-muted/30 transition-colors">
                                    <TableCell className="font-medium bg-muted/30">{metric.label}</TableCell>
                                    <TableCell className="text-right">
                                      {metric.formatter(getValue(singleMonth, metric.key))}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        );
                      }

                      // Multiple months layout
                      return (
                        <div className="overflow-x-auto">
                          <div className="min-w-full">
                            <Table>
                              <TableHeader>
                                <TableRow className="bg-muted/50">
                                  <TableHead className="font-semibold w-40 sticky left-0 bg-muted/50 z-10 border-r border-border/50">
                                    Metric
                                  </TableHead>
                                  {monthlyData.map((item: any, index: number) => (
                                    <TableHead key={index} className="text-center font-semibold min-w-32 whitespace-nowrap">
                                      {item.monthLabel || item.month}
                                    </TableHead>
                                  ))}
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {metrics.map((metric) => (
                                  <TableRow key={metric.key} className="hover:bg-muted/30 transition-colors">
                                    <TableCell className="font-medium bg-muted/30 sticky left-0 z-10 border-r border-border/50 whitespace-nowrap">
                                      {metric.label}
                                    </TableCell>
                                    {monthlyData.map((item: any, index: number) => (
                                      <TableCell key={index} className="text-center whitespace-nowrap">
                                        {metric.formatter(getValue(item, metric.key))}
                                      </TableCell>
                                    ))}
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        </div>
                      );
                    }
                    
                    return chartData.length === 1 ? (
                  <ResponsiveContainer key={chartKey} width="100%" height={400}>
                      <BarChart data={chartData} margin={{ top: 20, right: 10, left: 10, bottom: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis 
                        dataKey={trendsView === 'weekly' ? 'week' : 'month'} 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={10}
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        tickFormatter={(value) => {
                          if (trendsView === 'weekly') {
                            // Find the corresponding data item to get weekStart
                            const dataItem = chartData.find(item => item.week === value);
                            if (dataItem && dataItem.weekStart) {
                              const date = new Date(dataItem.weekStart);
                              return format(date, 'dd/MMM');
                            }
                            return value; 
                          }
                          const date = new Date(value);
                          return format(date, 'dd/MMM');
                        }}
                        interval={chartData.length > 15 ? 'preserveStartEnd' : 0}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis 
                        yAxisId="left" 
                        tickFormatter={(value) => {
                          if (value >= 1000) {
                            return `${(value / 1000).toFixed(0)}k`;
                          }
                          return value.toString();
                        }}
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={11}
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      />
                      <YAxis 
                        yAxisId="right" 
                        orientation="right" 
                        tickFormatter={(value) => `${value}%`}
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={11}
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Bar yAxisId="left" dataKey="revenue" fill="hsl(var(--chart-1))" name="Revenue" radius={[4, 4, 0, 0]} />
                        <Bar yAxisId="left" dataKey="profit" fill="hsl(var(--chart-2))" name="Profit" radius={[4, 4, 0, 0]} />
                        <Bar yAxisId="left" dataKey="adCost" fill="hsl(var(--chart-3))" name="Ad Cost" radius={[4, 4, 0, 0]} />
                        <Bar yAxisId="right" dataKey="tacos" fill="hsl(var(--chart-4))" name="TACOS" radius={[4, 4, 0, 0]} />
                        <Bar yAxisId="right" dataKey="roas" fill="hsl(var(--chart-5))" name="ROAS" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <ResponsiveContainer key={chartKey} width="100%" height={400}>
                      <LineChart data={chartData} margin={{ top: 20, right: 10, left: 10, bottom: 40 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis 
                          dataKey={trendsView === 'weekly' ? 'week' : 'month'} 
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={10}
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                          tickFormatter={(value) => {
                            if (trendsView === 'weekly') {
                              // Find the corresponding data item to get weekStart
                              const dataItem = chartData.find(item => item.week === value);
                              if (dataItem && dataItem.weekStart) {
                                const date = new Date(dataItem.weekStart);
                                return format(date, 'dd/MMM');
                              }
                              return value; // Fallback to week label
                            }
                            // Format date for display as "dd/MMM"
                            const date = new Date(value);
                            return format(date, 'dd/MMM');
                          }}
                          interval={chartData.length > 15 ? 'preserveStartEnd' : 0}
                          angle={-45}
                          textAnchor="end"
                          height={60}
                        />
                        <YAxis 
                          yAxisId="left" 
                          tickFormatter={(value) => {
                            if (value >= 1000) {
                              return `${(value / 1000).toFixed(0)}k`;
                            }
                            return value.toString();
                          }}
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={11}
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        />
                        <YAxis 
                          yAxisId="right" 
                          orientation="right" 
                          tickFormatter={(value) => `${value}%`}
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={11}
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                      <Legend />
                        <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="hsl(var(--chart-1))" strokeWidth={3} name="Revenue" dot={{ fill: 'hsl(var(--chart-1))', strokeWidth: 1, r: 3 }} activeDot={{ r: 5, strokeWidth: 1 }} />
                        <Line yAxisId="left" type="monotone" dataKey="profit" stroke="hsl(var(--chart-2))" strokeWidth={3} name="Profit" dot={{ fill: 'hsl(var(--chart-2))', strokeWidth: 1, r: 3 }} activeDot={{ r: 5, strokeWidth: 1 }} />
                        <Line yAxisId="left" type="monotone" dataKey="adCost" stroke="hsl(var(--chart-3))" strokeWidth={3} name="Ad Cost" dot={{ fill: 'hsl(var(--chart-3))', strokeWidth: 1, r: 3 }} activeDot={{ r: 5, strokeWidth: 1 }} />
                        <Line yAxisId="right" type="monotone" dataKey="tacos" stroke="hsl(var(--chart-4))" strokeWidth={2} name="TACOS" dot={{ fill: 'hsl(var(--chart-4))', strokeWidth: 1, r: 2 }} activeDot={{ r: 4, strokeWidth: 1 }} />
                        <Line yAxisId="right" type="monotone" dataKey="roas" stroke="hsl(var(--chart-5))" strokeWidth={2} name="ROAS" dot={{ fill: 'hsl(var(--chart-5))', strokeWidth: 1, r: 2 }} activeDot={{ r: 4, strokeWidth: 1 }} />
                    </LineChart>
                  </ResponsiveContainer>
                  );
                  })()}
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-chart-2" />
                      <CardTitle>
                        {unitsSoldView === 'daily' ? 'Daily Units Sold by Channel' : 'Weekly Units Sold by Channel'}
                  </CardTitle>
                    </div>
                    <Select value={unitsSoldView} onValueChange={(value: 'daily' | 'weekly') => setUnitsSoldView(value)}>
                      <SelectTrigger className="w-32 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <CardDescription>
                    {unitsSoldView === 'daily' ? 'Daily' : 'Weekly'} breakdown of units sold via different channels
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const unitsSoldData = unitsSoldView === 'weekly' 
                      ? dashboardData?.charts?.weeklyUnitsSoldTrends 
                      : dashboardData?.charts?.unitsSoldTrends;
                    
                    if (!unitsSoldData || unitsSoldData.length === 0) {
                      return (
                        <div className="flex items-center justify-center h-[320px] text-muted-foreground">
                          <div className="text-center">
                            <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p className="text-sm">No {unitsSoldView} units sold data available</p>
                          </div>
                        </div>
                      );
                    }
                    
                    return (
                  <ResponsiveContainer key={chartKey} width="100%" height={320}>
                    <BarChart data={unitsSoldData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis 
                        dataKey={unitsSoldView === 'weekly' ? 'week' : 'month'}
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={10}
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        tickFormatter={(value) => {
                          if (unitsSoldView === 'weekly') {
                            // Find the corresponding data item to get weekStart
                            const dataItem = unitsSoldData.find(item => item.week === value);
                            if (dataItem && dataItem.weekStart) {
                              const date = new Date(dataItem.weekStart);
                              return format(date, 'dd/MMM');
                            }
                            return value;
                          }
                          // Format date for display as "dd/MMM"
                          const date = new Date(value);
                          return format(date, 'dd/MMM');
                        }}
                        interval={unitsSoldData.length > 15 ? 'preserveStartEnd' : 0}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis 
                        tickFormatter={(value) => formatNumber(value)}
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      />
                      <Tooltip content={<UnitsSoldTooltip />} />
                      <Legend />
                      <Bar dataKey="adDriven" stackId="a" fill="hsl(var(--chart-1))" name="Ad-driven" radius={[0, 0, 4, 4]} />
                      <Bar dataKey="dealDriven" stackId="a" fill="hsl(var(--chart-2))" name="Deal-driven" />
                      <Bar dataKey="organic" stackId="a" fill="hsl(var(--chart-3))" name="Organic" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                    );
                  })()}
                </CardContent>
              </Card>
            </div>

            {/* Sales Deep Dive */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Sales by Weekday</CardTitle>
                  <CardDescription>Units sold for each day of the week</CardDescription>
                </CardHeader>
                <CardContent>
                  {(!dashboardData?.charts?.weekdaySales || dashboardData.charts.weekdaySales.length === 0) ? (
                    <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                      <div className="text-center">
                        <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-sm">No weekday sales data available</p>
                      </div>
                    </div>
                  ) : (
                  <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={dashboardData.charts.weekdaySales} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                      <XAxis 
                        dataKey="day"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        interval={0}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis 
                        tickFormatter={(value) => formatNumber(value)}
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                      />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          boxShadow: 'var(--shadow-card)'
                        }}
                        formatter={(value: number) => [formatNumber(value), 'Units']} 
                      />
                      <Bar dataKey="units" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  )}
                  
                  {/* Weekday Summary Stats */}
                  {dashboardData?.charts?.weekdaySales && dashboardData.charts.weekdaySales.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="text-center p-3 bg-muted/30 rounded-lg border border-border/50">
                          <div className="text-xl font-bold text-primary">
                            {formatNumber(Math.max(...dashboardData.charts.weekdaySales.map((d: any) => d.units || 0)))}
                          </div>
                          <div className="text-xs text-muted-foreground">Peak Day</div>
                          <div className="text-xs font-medium">
                            {dashboardData.charts.weekdaySales.find((d: any) => d.units === Math.max(...dashboardData.charts.weekdaySales.map((d: any) => d.units || 0)))?.day || '-'}
                          </div>
                        </div>
                        <div className="text-center p-3 bg-muted/30 rounded-lg border border-border/50">
                          <div className="text-xl font-bold text-secondary">
                            {formatNumber(Math.min(...dashboardData.charts.weekdaySales.map((d: any) => d.units || 0)))}
                          </div>
                          <div className="text-xs text-muted-foreground">Lowest Day</div>
                          <div className="text-xs font-medium">
                            {dashboardData.charts.weekdaySales.find((d: any) => d.units === Math.min(...dashboardData.charts.weekdaySales.map((d: any) => d.units || 0)))?.day || '-'}
                          </div>
                        </div>
                        <div className="text-center p-3 bg-muted/30 rounded-lg border border-border/50">
                          <div className="text-xl font-bold text-chart-3">
                            {formatNumber(Math.round(dashboardData.charts.weekdaySales.reduce((sum: number, d: any) => sum + (d.units || 0), 0) / dashboardData.charts.weekdaySales.length))}
                          </div>
                          <div className="text-xs text-muted-foreground">Daily Average</div>
                        </div>
                        <div className="text-center p-3 bg-muted/30 rounded-lg border border-border/50">
                          <div className="text-xl font-bold text-chart-4">
                            {formatNumber(dashboardData.charts.weekdaySales.reduce((sum: number, d: any) => sum + (d.units || 0), 0))}
                          </div>
                          <div className="text-xs text-muted-foreground">Weekly Total</div>
                        </div>
                  </div>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>By Sales State</CardTitle>
                  <CardDescription>Units sold by geographic location</CardDescription>
                </CardHeader>
                <CardContent>
                  {(!dashboardData?.topStates || dashboardData.topStates.length === 0) ? (
                    <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                      <div className="text-center">
                        <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-sm">No sales city data available</p>
                      </div>
                    </div>
                  ) : (
                  <div className="overflow-x-auto">
                    <div className="max-h-[400px] overflow-y-auto">
                      <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead className="w-16">Rank</TableHead>
                          <TableHead>State</TableHead>
                          <TableHead className="text-right">Units Sold</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                          {dashboardData.topStates.map((state: any, index: number) => (
                          <TableRow key={state.state || index} className="hover:bg-muted/30 transition-colors">
                            <TableCell className="font-medium">#{index + 1}</TableCell>
                            <TableCell className="font-medium">{state.state || '-'}</TableCell>
                            <TableCell className="text-right font-semibold">{formatNumber(state.units)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                      </Table>
                    </div>
                  </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Product Segment Performance */}
            <SortableTable
              title="Performance by Product Segment"
              description="Key metrics across product segments"
              data={dashboardData?.segmentPerformance || []}
              columns={[
                { 
                  key: 'segment', 
                  label: 'Segment', 
                  className: 'font-medium w-24',
                  render: (value: string) => (
                    <Badge variant={value === 'Hero' ? 'default' : value === 'Potential' ? 'secondary' : 'outline'}>
                      {value}
                            </Badge>
                  )
                },
                { key: 'revenue', label: 'Revenue', className: 'text-right w-24' },
                { key: 'adCost', label: 'Ad Cost', className: 'text-right w-24' },
                { key: 'profit', label: 'Profit', className: 'text-right w-24' },
                { key: 'units', label: 'Units', render: (value: number) => formatNumber(value), className: 'text-right w-20' },
                { key: 'acos', label: 'ACoS', render: (value: number) => `${formatNumber(value)}%`, className: 'text-right w-16' }
              ]}
              itemsPerPage={10}
            />

            {/* New Sortable Tables */}
            <div className="grid grid-cols-1 gap-8">
              <SortableTable
                title="Performance by SKU"
                description="Detailed performance metrics for individual SKUs with sorting capabilities"
                data={dashboardData?.performanceTables?.skuData || []}
                columns={skuColumns}
                itemsPerPage={15}
              />
              
              <SortableTable
                title="Performance by Category"
                description="Comprehensive performance metrics by product category with sorting capabilities"
                data={dashboardData?.performanceTables?.categoryData || []}
                columns={categoryColumns}
                itemsPerPage={10}
              />
              
              <SortableTable
                title="Performance by Sub Category"
                description="Comprehensive performance metrics by product sub category with sorting capabilities"
                data={dashboardData?.performanceTables?.subCategoryData || []}
                columns={subCategoryColumns}
                itemsPerPage={10}
              />
              
              <SortableTable
                title="Performance by Class"
                description="Comprehensive performance metrics by product class with sorting capabilities"
                data={dashboardData?.performanceTables?.classData || []}
                columns={classColumns}
                itemsPerPage={10}
              />
              
              <SortableTable
                title="Performance by Subclass"
                description="Comprehensive performance metrics by product subclass with sorting capabilities"
                data={dashboardData?.performanceTables?.subclassData || []}
                columns={subclassColumns}
                itemsPerPage={10}
              />
            </div>
              </>
            ) : (
              /* Empty state when no live data */
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-muted-foreground mb-2">Dashboard Unavailable</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                  Live dashboard data is currently unavailable. Please check your connection and try again later.
                </p>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  If this issue persists, please contact the support team for assistance.
                </p>
              </div>
            )}

          </div>
        </div>
      </main>

      {/* Floating Action Button with Active Filters Popover */}
      {(
        productType !== "All Types" || 
        category !== "All Categories" || 
        subCategory !== "All Sub Categories" || 
        classFilter !== "All Classes" || 
        subClass !== "All Sub Classes" || 
        sku !== "All SKUs" || 
        selectedTimeframe !== 'thismonth'
      ) && (
        <div className="fixed right-4 bottom-32 z-50">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                size="lg"
                className="h-14 w-14 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 bg-profit-yellow/70 hover:bg-profit-yellow/90 text-[#1A2B3C] border-2 border-profit-yellow/20 hover:border-profit-yellow/40 ring-2 ring-profit-yellow/40 ring-offset-2 ring-offset-background"
                title="View Active Filters"
              >
                <Search className="h-6 w-6" />
                <div className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-4" align="end" side="top">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-primary/20 border border-primary/30">
                    <Search className="h-4 w-4 text-primary" />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">Active Filters</h3>
                  <span className="text-xs text-muted-foreground">- click to remove</span>
                </div>
                <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto">
                  {productType !== "All Types" && (
                    <Badge 
                      variant="secondary" 
                      className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors px-2 py-1 text-xs font-medium"
                      onClick={() => setProductType("All Types")}
                    >
                      Product Type: {productType}
                      <X className="h-3 w-3 ml-1" />
                    </Badge>
                  )}
                  
                  {category !== "All Categories" && (
                    <Badge 
                      variant="secondary" 
                      className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors px-2 py-1 text-xs font-medium"
                      onClick={() => setCategory("All Categories")}
                    >
                      Category: {category}
                      <X className="h-3 w-3 ml-1" />
                    </Badge>
                  )}
                  
                  {subCategory !== "All Sub Categories" && (
                    <Badge 
                      variant="secondary" 
                      className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors px-2 py-1 text-xs font-medium"
                      onClick={() => setSubCategory("All Sub Categories")}
                    >
                      Sub Category: {subCategory}
                      <X className="h-3 w-3 ml-1" />
                    </Badge>
                  )}
                  
                  {classFilter !== "All Classes" && (
                    <Badge 
                      variant="secondary" 
                      className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors px-2 py-1 text-xs font-medium"
                      onClick={() => setClassFilter("All Classes")}
                    >
                      Class: {classFilter}
                      <X className="h-3 w-3 ml-1" />
                    </Badge>
                  )}
                  
                  {subClass !== "All Sub Classes" && (
                    <Badge 
                      variant="secondary" 
                      className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors px-2 py-1 text-xs font-medium"
                      onClick={() => setSubClass("All Sub Classes")}
                    >
                      Sub Class: {subClass}
                      <X className="h-3 w-3 ml-1" />
                    </Badge>
                  )}
                  
                  {sku !== "All SKUs" && (
                    <Badge 
                      variant="secondary" 
                      className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors px-2 py-1 text-xs font-medium"
                      onClick={() => setSku("All SKUs")}
                    >
                      SKU: {sku}
                      <X className="h-3 w-3 ml-1" />
                    </Badge>
                  )}
                  
                  {selectedTimeframe !== 'thismonth' && (
                    <Badge 
                      variant="secondary" 
                      className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors px-2 py-1 text-xs font-medium"
                      onClick={() => {
                        setSelectedTimeframe('thismonth');
                        setDateRangeApplied(false);
                      }}
                    >
                      Timeframe: {selectedTimeframe === 'custom' ? 'Custom' : selectedTimeframe}
                      <X className="h-3 w-3 ml-1" />
                    </Badge>
                  )}
                  
                  {selectedTimeframe === 'custom' && dateRangeApplied && dateRangeStart && dateRangeEnd && (
                    <Badge 
                      variant="secondary" 
                      className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground transition-colors px-2 py-1 text-xs font-medium"
                      onClick={() => {
                        setDateRangeStart(undefined);
                        setDateRangeEnd(undefined);
                        setDateRangeApplied(false);
                      }}
                    >
                      Date Range: {dateRangeStart && dateRangeEnd ? `${format(dateRangeStart, "MMM dd")} - ${format(dateRangeEnd, "MMM dd")}` : 'Custom'}
                      <X className="h-3 w-3 ml-1" />
                    </Badge>
                  )}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      )}
    </div>
  );
}