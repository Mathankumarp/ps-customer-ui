import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { CampaignDetailsModal } from "@/components/modals/CampaignDetailsModal";
import { Pagination, CustomPagination } from "@/components/ui/pagination";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Download, RefreshCw, TrendingUp, TrendingDown, IndianRupee, Package, Target, Zap, AlertTriangle, BarChart3, Search, X, Check, ChevronsUpDown, Info, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { dashboardApi } from "@/lib/api";
import { AdAnalyticsData, AdAnalyticsMetric, CampaignDetails } from "@/types/adAnalytics";

// Extended AdAnalyticsMetric with icon
interface AdAnalyticsMetricWithIcon extends AdAnalyticsMetric {
  icon: React.ReactNode;
}

export function AdAnalytics() {
  // Color mapping for metric change types
  const colorMap: Record<string, string> = {
    green: "bg-profit-green/20 text-profit-green border-profit-green/30",
    red: "bg-profit-red/20 text-profit-red border-profit-red/30",
    blue: "bg-profit-blue/20 text-profit-blue border-profit-blue/30",
    orange: "bg-profit-orange/20 text-profit-orange border-profit-orange/30",
    purple: "bg-profit-purple/20 text-profit-purple border-profit-purple/30",
  };

  // Custom scrollbar styles for filter dropdowns
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .filter-dropdown::-webkit-scrollbar {
        width: 6px;
      }
      .filter-dropdown::-webkit-scrollbar-track {
        background: hsl(var(--muted));
        border-radius: 3px;
      }
      .filter-dropdown::-webkit-scrollbar-thumb {
        background: hsl(var(--muted-foreground));
        border-radius: 3px;
      }
      .filter-dropdown::-webkit-scrollbar-thumb:hover {
        background: hsl(var(--foreground));
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('ad-analytics');
  const [availableCurrencies, setAvailableCurrencies] = useState<string[]>([]);
  const [currency, setCurrency] = useState("");
  const [currencySelected, setCurrencySelected] = useState(false);
  const [productType, setProductType] = useState("All Types");
  const [category, setCategory] = useState("All Categories");
  const [subCategory, setSubCategory] = useState("All Sub Categories");
  const [classFilter, setClassFilter] = useState("All Classes");
  const [subClass, setSubClass] = useState("All Sub Classes");
  const [sku, setSku] = useState("All SKUs");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [underperformerFilter, setUnderperformerFilter] = useState<boolean | undefined>(undefined);

  // Sorting state
  const [sortBy, setSortBy] = useState<string>("");
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Popover open states for searchable filters
  const [productTypeOpen, setProductTypeOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [subCategoryOpen, setSubCategoryOpen] = useState(false);
  const [classOpen, setClassOpen] = useState(false);
  const [subClassOpen, setSubClassOpen] = useState(false);
  const [skuOpen, setSkuOpen] = useState(false);
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [selectedSku, setSelectedSku] = useState("");
  const [adAnalyticsMetrics, setAdAnalyticsMetrics] = useState<AdAnalyticsMetric[]>([]);
  const [campaignDetails, setCampaignDetails] = useState<CampaignDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [campaignLoading, setCampaignLoading] = useState<string | null>(null); // Track which SKU is loading
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  
  // Frontend pagination state
  const [allData, setAllData] = useState<AdAnalyticsData[]>([]);
  const [currentPageData, setCurrentPageData] = useState<AdAnalyticsData[]>([]);
  
  // Dynamic filter options from backend data
  const [filterOptions, setFilterOptions] = useState({
    productTypes: ['All Types'],
    categories: ['All Categories'],
    subCategories: ['All Sub Categories'],
    classes: ['All Classes'],
    subClasses: ['All Sub Classes'],
    skus: ['All SKUs']
  });
  
  const { toast } = useToast();

  const lastUpdated = format(new Date(), "M/d/yyyy h:mm:ss a");
  const itemsPerPage = 20;

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Handle sorting
  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortDirection('desc');
    }
  };

  // Sort icon component
  const SortIcon = ({ column }: { column: string }) => {
    if (sortBy !== column) {
      return <ArrowUpDown className="h-4 w-4 ml-1 opacity-50" />;
    }
    return sortDirection === 'asc' ? 
      <ArrowUp className="h-4 w-4 ml-1 text-primary" /> : 
      <ArrowDown className="h-4 w-4 ml-1 text-primary" />;
  };

  // Client-side sorting function
  const getSortedData = () => {
    if (!sortBy) return allData;
    
    const dataArray = Array.isArray(allData) ? allData : [];
    
    return [...dataArray].sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'sku':
          aValue = a.sku || '';
          bValue = b.sku || '';
          return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
          
        case 'salesVelocity':
          // Extract numeric value from Month C part
          aValue = parseFloat(a.salesVelocity.match(/Month C\s*([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          bValue = parseFloat(b.salesVelocity.match(/Month C\s*([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'revenue':
          // Extract numeric value from Month C part
          aValue = parseFloat(a.revenue.match(/Month C\s*[₹$]?([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          bValue = parseFloat(b.revenue.match(/Month C\s*[₹$]?([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'adSpend':
          // Extract numeric value from Month C part
          aValue = parseFloat(a.adSpend.match(/Month C\s*[₹$]?([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          bValue = parseFloat(b.adSpend.match(/Month C\s*[₹$]?([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'acos':
          // Extract numeric value from Month C part
          aValue = parseFloat(a.acos.match(/Month C\s*([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          bValue = parseFloat(b.acos.match(/Month C\s*([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'roas':
          // Extract numeric value from Month C part
          aValue = parseFloat(a.roas.match(/Month C\s*([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          bValue = parseFloat(b.roas.match(/Month C\s*([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'tacos':
          // Extract numeric value from Month C part
          aValue = parseFloat(a.tacos.match(/Month C\s*([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          bValue = parseFloat(b.tacos.match(/Month C\s*([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'convRate':
          // Extract numeric value from Month C part
          aValue = parseFloat(a.convRate.match(/Month C\s*([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          bValue = parseFloat(b.convRate.match(/Month C\s*([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
          
        case 'impressions':
          // Extract numeric value from Month C part
          aValue = parseFloat(a.impressions.match(/Month C\s*([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          bValue = parseFloat(b.impressions.match(/Month C\s*([0-9,]+\.?[0-9]*)/)?.[1]?.replace(/,/g, '') || '0');
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
          
        default:
          return 0;
      }
    });
  };

  // Update current page data when allData, currentPage, or sorting changes
  useEffect(() => {
    const sortedData = getSortedData();
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageData = sortedData.slice(startIndex, endIndex);
    setCurrentPageData(pageData);
    setTotalItems(sortedData.length);
    setTotalPages(Math.ceil(sortedData.length / itemsPerPage));
  }, [allData, currentPage, itemsPerPage, sortBy, sortDirection]);

  // Load dashboard currencies on component mount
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
        // Set empty array to show "No Currency" option
        setAvailableCurrencies([]);
        setCurrency("");
        setCurrencySelected(false);
      }
    } catch (error) {
      console.error('Failed to load dashboard currencies:', error);
      // On error, set empty array to show "No Currency" option
      setAvailableCurrencies([]);
      setCurrency("");
      setCurrencySelected(false);
    }
  };

  // Load ad analytics data with specific currency
  const loadAdAnalyticsDataWithCurrency = async (currencyCode: string) => {
    setLoading(true);
    try {
      const response = await dashboardApi.getAdAnalyticsData({
        page: 1, // Always get page 1 to get all data
        limit: 1000, // Get a large number to fetch all data
        search: searchTerm,
        currency_code: currencyCode.toLowerCase(),
        filters: {
          productType: productType !== "All Types" ? productType : undefined,
          category: category !== "All Categories" ? category : undefined,
          subCategory: subCategory !== "All Sub Categories" ? subCategory : undefined,
          class: classFilter !== "All Classes" ? classFilter : undefined,
          subClass: subClass !== "All Sub Classes" ? subClass : undefined,
          sku: sku !== "All SKUs" ? sku : undefined,
          underperformer: underperformerFilter,
        }
      });

      if (!response.success) {
        toast({
          title: "Error loading data",
          description: response.message || "Failed to load ad analytics data",
          variant: "destructive",
        });
        return;
      }

      // Store all data locally - ensure it's always an array
      const dataArray = Array.isArray(response.data) ? response.data : [];
      setAllData(dataArray);
      setAdAnalyticsMetrics(response.metrics || []);
      setTotalItems(dataArray.length);
      
      // Calculate total pages based on local data
      const calculatedTotalPages = Math.ceil(dataArray.length / itemsPerPage);
      setTotalPages(calculatedTotalPages);
      
      // Use filter data from backend response
      if (response.filters && Array.isArray(response.filters)) {
        const filterData = response.filters;
        
        // Extract unique values from backend filter data
        const uniqueProductTypes = [...new Set(filterData.map(item => item.product_type).filter(Boolean))] as string[];
        const uniqueCategories = [...new Set(filterData.map(item => item.category).filter(Boolean))] as string[];
        const uniqueSubCategories = [...new Set(filterData.map(item => item.sub_category).filter(Boolean))] as string[];
        const uniqueClasses = [...new Set(filterData.map(item => item.class).filter(Boolean))] as string[];
        const uniqueSubClasses = [...new Set(filterData.map(item => item.sub_class).filter(Boolean))] as string[];
        const uniqueSkus = [...new Set(filterData.map(item => item.sd_sku).filter(Boolean))] as string[];

        setFilterOptions({
          productTypes: ['All Types', ...uniqueProductTypes],
          categories: ['All Categories', ...uniqueCategories],
          subCategories: ['All Sub Categories', ...uniqueSubCategories],
          classes: ['All Classes', ...uniqueClasses],
          subClasses: ['All Sub Classes', ...uniqueSubClasses],
          skus: ['All SKUs', ...uniqueSkus]
        });
      }

      if (!response.isLiveData) {
        toast({
          title: "Using offline data",
          description: "Live data unavailable, showing cached results",
          variant: "default",
        });
      }
       
      // Show success toast with backend message
      toast({
        title: "Data loaded successfully",
        description: response.message || "Ad Analytics data has been updated",
      });
    } catch (error) {
      console.error('Failed to load ad analytics data:', error);
      toast({
        title: "Error loading data",
        description: "Failed to load ad analytics data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Load ad analytics data
  const loadAdAnalyticsData = async () => {
    loadAdAnalyticsDataWithCurrency(currency);
  };

  // Load campaign details
  const loadCampaignDetails = async (skuName: string) => {
    setCampaignLoading(skuName);  
    try {
      const response = await dashboardApi.getCampaignDetails(skuName, currency.toLowerCase());
      console.log('Campaign details response:', response);
      
      // Check if the response was successful
      if (!response.success) {
        toast({
          title: "Error loading campaigns",
          description: response.message || "Failed to load campaign details",
          variant: "destructive",
        });
        return;
      }
      
      setCampaignDetails(response.data.campaigns);
      
      // Show success toast with backend message
      toast({
        title: "Campaigns loaded",
        description: response.message || "Campaign details loaded successfully",
      });
    } catch (error) {
      console.error('Failed to load campaign details:', error);
      toast({
        title: "Error loading campaigns",
        description: "Failed to load campaign details",
        variant: "destructive",
      });
    } finally {
      setCampaignLoading(null);
    }
  };



  // Load currencies on component mount
  useEffect(() => {
    loadDashboardCurrencies();
  }, []);

  // Load data only after currency selection and when filters change
  useEffect(() => {
    if (currencySelected && currency) {
      // Add a small delay to ensure loading state is visible
      const timeoutId = setTimeout(() => {
        loadAdAnalyticsData();
      }, 100);
      
      return () => clearTimeout(timeoutId);
    }
  }, [currencySelected, currency, searchTerm, productType, category, subCategory, classFilter, subClass, sku, underperformerFilter]);

  // Handle currency change
  const handleCurrencyChange = (newCurrency: string) => {
    setCurrency(newCurrency);
    setCurrencySelected(true);
    // Directly call API with new currency instead of relying on useEffect
    setTimeout(() => {
      loadAdAnalyticsDataWithCurrency(newCurrency);
    }, 0);
  };

  // Helper function to format data in Month/Week structure with units sold
  const formatDataDisplay = (data: string) => {
    const lines = data.split('\n');
    const monthLines = lines.filter(line => line.includes('Month'));
    const weekLines = lines.filter(line => line.includes('Week'));
    
    if (monthLines.length === 0 && weekLines.length === 0) return data; // Fallback to original format
    
    const parseLine = (line: string) => {
      const cleanLine = line.replace(/^(Month|Week)\s*/, '');
      if (cleanLine.includes('C') && cleanLine.includes('L')) {
        // Find the position of 'L' and split properly
        const lIndex = cleanLine.indexOf('L');
        if (lIndex !== -1) {
          const currentPart = cleanLine.substring(0, lIndex).trim();
          const lastPart = cleanLine.substring(lIndex + 1).trim();
          
          return (
            <div className="space-y-1">
              <div className="text-xs text-foreground font-semibold">
                {currentPart}
              </div>
              {lastPart && (
                <div className="text-xs text-muted-foreground">
                  L {lastPart}
                </div>
              )}
            </div>
          );
        }
      }
      return <div className="text-xs">{cleanLine}</div>;
    };
    
    return (
      <div className="space-y-3 text-sm">
        {monthLines.length > 0 && (
          <div className="space-y-1">
            <div className="text-xs font-semibold">Month</div>
            {monthLines.map((line, index) => (
              <div key={index}>
                {parseLine(line)}
              </div>
            ))}
          </div>
        )}
        {weekLines.length > 0 && (
          <div className="space-y-1">
            <div className="text-xs font-medium">Week</div>
            {weekLines.map((line, index) => (
              <div key={index}>
                {parseLine(line)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Helper function specifically for Sales Velocity with Month/Week/Day format
  const formatSalesVelocity = (data: string) => {
    const lines = data.split('\n');
    const monthLines = lines.filter(line => line.includes('Month'));
    const weekLines = lines.filter(line => line.includes('Week'));
    const dayLines = lines.filter(line => line.includes('Day'));
    
    if (monthLines.length === 0 && weekLines.length === 0 && dayLines.length === 0) return data; // Fallback to original format
    
    const parseLine = (line: string) => {
      const cleanLine = line.replace(/^(Month|Week|Day)\s*/, '');
      if (cleanLine.includes('C') && cleanLine.includes('L')) {
        // Find the position of 'L' and split properly
        const lIndex = cleanLine.indexOf('L');
        if (lIndex !== -1) {
          const currentPart = cleanLine.substring(0, lIndex).trim();
          const lastPart = cleanLine.substring(lIndex + 1).trim();
          
          return (
            <div className="space-y-1">
              <div className="text-xs text-foreground font-semibold">
                {currentPart}
              </div>
              {lastPart && (
                <div className="text-xs text-muted-foreground">
                  L {lastPart}
                </div>
              )}
            </div>
          );
        }
      } else if (cleanLine.includes('Y') && cleanLine.includes('L')) {
        // Handle Day format with Y (Yesterday) and L (Last)
        const yIndex = cleanLine.indexOf('Y');
        const lIndex = cleanLine.indexOf('L');
        if (yIndex !== -1 && lIndex !== -1) {
          const yesterdayPart = cleanLine.substring(yIndex + 1, lIndex).trim();
          const lastPart = cleanLine.substring(lIndex + 1).trim();
          
          return (
            <div className="space-y-1">
              <div className="text-xs text-foreground font-semibold">
                Y {yesterdayPart}
              </div>
              {lastPart && (
                <div className="text-xs text-muted-foreground">
                  L {lastPart}
                </div>
              )}
            </div>
          );
        }
      }
      return <div className="text-xs">{cleanLine}</div>;
    };
    
    return (
      <div className="space-y-3 text-sm">
        {monthLines.length > 0 && (
          <div className="space-y-1">
            <div className="text-xs font-semibold">Month</div>
            {monthLines.map((line, index) => (
              <div key={index}>
                {parseLine(line)}
              </div>
            ))}
          </div>
        )}
        {weekLines.length > 0 && (
          <div className="space-y-1">
            <div className="text-xs font-medium">Week</div>
            {weekLines.map((line, index) => (
              <div key={index}>
                {parseLine(line)}
              </div>
            ))}
          </div>
        )}
        {dayLines.length > 0 && (
          <div className="space-y-1">
            <div className="text-xs font-medium">Day</div>
            {dayLines.map((line, index) => (
              <div key={index}>
                {parseLine(line)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Helper function to format Revenue with Units Sold
  const formatRevenueWithUnits = (revenue: string | undefined | null, unitSold: string | undefined | null) => {
    // Add null/undefined checks
    if (!revenue || !unitSold) {
      return <div className="text-sm text-muted-foreground">No data available</div>;
    }
    
    const revenueLines = revenue.split('\n');
    const unitLines = unitSold.split('\n');
    
    const parseRevenueLine = (line: string) => {
      const cleanLine = line.replace(/^(Month|Week)\s*/, '');
      if (cleanLine.includes('C') && cleanLine.includes('L')) {
        const lIndex = cleanLine.indexOf('L');
        if (lIndex !== -1) {
          const currentPart = cleanLine.substring(0, lIndex).trim();
          const lastPart = cleanLine.substring(lIndex + 1).trim();
          
          return {
            current: currentPart.replace(/^C\s*/, ''),
            last: lastPart.replace(/^L\s*/, '')
          };
        }
      }
      return { current: cleanLine, last: '' };
    };
    
    const parseUnitLine = (line: string) => {
      const cleanLine = line.replace(/^(Month|Week)\s*/, '');
      if (cleanLine.includes('C') && cleanLine.includes('L')) {
        const lIndex = cleanLine.indexOf('L');
        if (lIndex !== -1) {
          const currentPart = cleanLine.substring(0, lIndex).trim();
          const lastPart = cleanLine.substring(lIndex + 1).trim();
          
          return {
            current: currentPart.replace(/^C\s*/, ''),
            last: lastPart.replace(/^L\s*/, '')
          };
        }
      }
      return { current: cleanLine, last: '' };
    };
    
    return (
      <div className="space-y-3 text-sm">
        {revenueLines.map((revenueLine, index) => {
          const unitLine = unitLines[index] || '';
          const revenueData = parseRevenueLine(revenueLine);
          const unitData = parseUnitLine(unitLine);
          const timeframe = revenueLine.includes('Month') ? 'Month' : 'Week';
          
          return (
            <div key={index} className="space-y-1">
              <div className="text-xs font-semibold">{timeframe}</div>
              <div className="space-y-1">
                <div className="text-xs text-foreground font-semibold">
                  C {revenueData.current}
                </div>
                {unitData.current && (
                  <div className="text-xs text-foreground font-medium">
                    units: {unitData.current}
                  </div>
                )}
                {revenueData.last && (
                  <div className="text-xs text-muted-foreground">
                    L {revenueData.last}
                  </div>
                )}
                {unitData.last && (
                  <div className="text-xs text-muted-foreground">
                    units: {unitData.last}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Create metrics with icons for display
  const adAnalyticsMetricsWithIcons: AdAnalyticsMetricWithIcon[] = adAnalyticsMetrics.map((metric, index) => {
    const icons = [
      <IndianRupee className="h-4 w-4" />,
      <Package className="h-4 w-4" />,
      <Target className="h-4 w-4" />,
      <TrendingUp className="h-4 w-4" />,
      <Zap className="h-4 w-4" />,
      <AlertTriangle className="h-4 w-4" />
    ];
    
    return {
      ...metric,
      icon: icons[index] || <BarChart3 className="h-4 w-4" />
    };
  });

  // Handle underperformer filter click
  const handleUnderperformerClick = () => {
    if (underperformerFilter === true) {
      setUnderperformerFilter(undefined);
    } else {
      setUnderperformerFilter(true);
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
    setUnderperformerFilter(undefined);
    setSearchTerm("");
  };

  const handleRefresh = () => {
    loadAdAnalyticsData();
  };

  const handleExportCSV = () => {
    // Helper function to extract Current and Last values from Month/Week data
    const extractCurrentLastValues = (data: string) => {
      const lines = data.split('\n');
      const monthLine = lines.find(line => line.includes('Month'));
      const weekLine = lines.find(line => line.includes('Week'));
      
      const extractValues = (line: string) => {
        if (!line) return { current: '', last: '' };
        
        // Remove Month/Week prefix and extract C and L values
        const cleanLine = line.replace(/^(Month|Week)\s*/, '');
        if (cleanLine.includes('C') && cleanLine.includes('L')) {
          const lIndex = cleanLine.indexOf('L');
          if (lIndex !== -1) {
            const currentPart = cleanLine.substring(0, lIndex).trim();
            const lastPart = cleanLine.substring(lIndex + 1).trim();
            
            // Remove C prefix and currency symbols, then clean up
            const current = currentPart.replace(/^C\s*/, '').replace(/[₹$€,]/g, '').trim();
            const last = lastPart.replace(/[₹$€,]/g, '').trim();
            
            return { current, last };
          }
        }
        return { current: '', last: '' };
      };
      
      const monthValues = extractValues(monthLine);
      const weekValues = extractValues(weekLine);
      
      return { 
        month: monthValues, 
        week: weekValues 
      };
    };

    // Helper function to extract Sales Velocity values (Current/Last for Month/Week, Yesterday/Last for Day)
    const extractSalesVelocityValues = (data: string) => {
      const lines = data.split('\n');
      const monthLine = lines.find(line => line.includes('Month'));
      const weekLine = lines.find(line => line.includes('Week'));
      const dayLine = lines.find(line => line.includes('Day'));
      
      const extractValues = (line: string) => {
        if (!line) return { current: '', last: '' };
        
        const cleanLine = line.replace(/^(Month|Week|Day)\s*/, '');
        if (cleanLine.includes('C') && cleanLine.includes('L')) {
          const lIndex = cleanLine.indexOf('L');
          if (lIndex !== -1) {
            const currentPart = cleanLine.substring(0, lIndex).trim();
            const lastPart = cleanLine.substring(lIndex + 1).trim();
            
            // Remove C prefix and units/day, then clean up
            const current = currentPart.replace(/^C\s*/, '').replace(/\s*units\/day/g, '').trim();
            const last = lastPart.replace(/\s*units\/day/g, '').trim();
            
            return { current, last };
          }
        } else if (cleanLine.includes('Y') && cleanLine.includes('L')) {
          // Handle Day format with Y (Yesterday) and L (Last)
          const yIndex = cleanLine.indexOf('Y');
          const lIndex = cleanLine.indexOf('L');
          if (yIndex !== -1 && lIndex !== -1) {
            const yesterdayPart = cleanLine.substring(yIndex + 1, lIndex).trim();
            const lastPart = cleanLine.substring(lIndex + 1).trim();
            
            const yesterday = yesterdayPart.replace(/^Y\s*/, '').replace(/\s*units\/day/g, '').trim();
            const last = lastPart.replace(/\s*units\/day/g, '').trim();
            
            return { current: yesterday, last }; // Yesterday becomes current for Day
          }
        }
        return { current: '', last: '' };
      };
      
      const monthValues = extractValues(monthLine);
      const weekValues = extractValues(weekLine);
      const dayValues = extractValues(dayLine);
      
      return { 
        month: monthValues, 
        week: weekValues, 
        day: dayValues 
      };
    };

    const csvContent = [
      [
        "SKU Name", 
        "Category", 
        "Product Type",
        "Sales Velocity - Month Current", 
        "Sales Velocity - Month Last", 
        "Sales Velocity - Week Current", 
        "Sales Velocity - Week Last", 
        "Sales Velocity - Day Current", 
        "Sales Velocity - Day Last",
        "Revenue - Month Current", 
        "Revenue - Month Last", 
        "Revenue - Week Current", 
        "Revenue - Week Last", 
        "Units Sold - Month Current",
        "Units Sold - Month Last",
        "Units Sold - Week Current",
        "Units Sold - Week Last",
        "Ad Spend - Month Current", 
        "Ad Spend - Month Last", 
        "Ad Spend - Week Current", 
        "Ad Spend - Week Last", 
        "ACOS - Month Current", 
        "ACOS - Month Last", 
        "ACOS - Week Current", 
        "ACOS - Week Last", 
        "ROAS - Month Current", 
        "ROAS - Month Last", 
        "ROAS - Week Current", 
        "ROAS - Week Last", 
        "TACOS - Month Current", 
        "TACOS - Month Last", 
        "TACOS - Week Current", 
        "TACOS - Week Last", 
        "Conv Rate - Month Current", 
        "Conv Rate - Month Last", 
        "Conv Rate - Week Current", 
        "Conv Rate - Week Last", 
        "Impressions - Month Current", 
        "Impressions - Month Last", 
        "Impressions - Week Current", 
        "Impressions - Week Last", 
        "Campaigns"
      ],
      ...allData.map(item => {
        const salesVelocity = extractSalesVelocityValues(item.salesVelocity);
        const revenue = extractCurrentLastValues(item.revenue);
        const unitSold = extractCurrentLastValues(item.unitSold || '');
        const adSpend = extractCurrentLastValues(item.adSpend);
        const acos = extractCurrentLastValues(item.acos);
        const roas = extractCurrentLastValues(item.roas);
        const tacos = extractCurrentLastValues(item.tacos);
        const convRate = extractCurrentLastValues(item.convRate);
        const impressions = extractCurrentLastValues(item.impressions);
        
        return [
          item.sku,
          item.category || 'N/A',
          item.productType || 'N/A',
          salesVelocity.month.current,
          salesVelocity.month.last,
          salesVelocity.week.current,
          salesVelocity.week.last,
          salesVelocity.day.current,
          salesVelocity.day.last,
          revenue.month.current,
          revenue.month.last,
          revenue.week.current,
          revenue.week.last,
          unitSold.month.current,
          unitSold.month.last,
          unitSold.week.current,
          unitSold.week.last,
          adSpend.month.current,
          adSpend.month.last,
          adSpend.week.current,
          adSpend.week.last,
          acos.month.current,
          acos.month.last,
          acos.week.current,
          acos.week.last,
          roas.month.current,
          roas.month.last,
          roas.week.current,
          roas.week.last,
          tacos.month.current,
          tacos.month.last,
          tacos.week.current,
          tacos.week.last,
          convRate.month.current,
          convRate.month.last,
          convRate.week.current,
          convRate.week.last,
          impressions.month.current,
          impressions.month.last,
          impressions.week.current,
          impressions.week.last,
          item.campaigns
        ];
      })
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ad-analytics-export.csv";
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: "Ad Analytics data exported to CSV",
    });
  };

  const handleExportMatrix = () => {
    handleExportCSV();
  };

  const handleCampaignClick = async (skuName: string) => {
    setSelectedSku(skuName);
    await loadCampaignDetails(skuName);
    setCampaignModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background pt-14">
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
      
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black/50 md:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className={cn(
        "transition-all duration-300 ease-in-out pt-4 sm:pt-6 md:pt-8 pb-4 sm:pb-6 md:pb-8 px-4 sm:px-6 md:px-8",
        sidebarCollapsed ? "md:ml-16" : "md:ml-64",
        "bg-gradient-to-br from-background via-background to-muted/30 min-h-[calc(100vh-3.5rem)] relative overflow-hidden"
      )}>
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 pointer-events-none" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl opacity-30 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full blur-3xl opacity-30 pointer-events-none" />
        
        <div className="relative z-10">
          {/* Header Section */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 sm:mb-10 lg:mb-12">
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="p-2 sm:p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 backdrop-blur-sm border border-primary/20">
                  <BarChart3 className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-primary via-foreground to-primary/70 bg-clip-text text-transparent">
                    Ad Analytics Dashboard
                  </h1>
                  <p className="text-sm sm:text-base text-muted-foreground mt-1 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-profit-green animate-pulse" />
                    Last updated: {lastUpdated}   
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-3 mt-4 lg:mt-0">
            <Select value={currency} onValueChange={handleCurrencyChange} disabled={availableCurrencies.length === 0}>
              <SelectTrigger className="w-20 sm:w-24 h-10 sm:h-11 bg-card/80 backdrop-blur-sm border-primary/20 hover:border-primary/40 transition-colors duration-200">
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
                onClick={handleExportCSV} 
                className="h-10 sm:h-11 bg-card/80 backdrop-blur-sm border-muted-foreground/30 hover:border-muted-foreground/50 hover:bg-muted/20 transition-all duration-200 text-sm sm:text-base text-muted-foreground hover:text-foreground"
              >
                <Download className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Export CSV</span>
              </Button>
             
              <Button 
                variant="default" 
                onClick={handleRefresh} 
                className="h-10 sm:h-11 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-200 text-sm sm:text-base text-primary-foreground"
              >
                <RefreshCw className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
             </div>
           </div>

           {/* Hierarchical Filters */}
          <Card className="mb-8 sm:mb-10 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 rounded-lg" />
            <CardHeader className="pb-4 sm:pb-6 relative">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg sm:text-xl font-bold flex items-center gap-2 sm:gap-3">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
                    <Target className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                  </div>
                  <span className="bg-gradient-to-r from-primary to-foreground bg-clip-text text-transparent">
                    Smart Filters
                  </span>
                </CardTitle>
                                 <Button 
                   variant="outline" 
                   onClick={clearAllFilters} 
                   className="h-8 sm:h-9 bg-card/80 backdrop-blur-sm border-muted-foreground/30 hover:border-muted-foreground/50 hover:bg-muted/20 transition-all duration-200 text-sm sm:text-base text-muted-foreground hover:text-foreground">
                   <X className="h-4 w-4 sm:mr-2" />
                   <span className="hidden sm:inline">Clear Filters</span>
                 </Button>
              </div>
            </CardHeader>
            <CardContent className="relative">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-6">
                <div className="group">
                  <label className="text-xs sm:text-sm font-semibold text-muted-foreground mb-2 sm:mb-3 block flex items-center gap-2">
                    <div className="w-1 h-3 sm:h-4 bg-primary rounded-full" />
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
                        <CommandList className="max-h-48 overflow-y-auto filter-dropdown">
                          <CommandEmpty>No product type found.</CommandEmpty>
                          <CommandGroup>
                            {filterOptions.productTypes.map((type) => (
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
                        <CommandList className="max-h-48 overflow-y-auto filter-dropdown">
                          <CommandEmpty>No category found.</CommandEmpty>
                          <CommandGroup>
                            {filterOptions.categories.map((cat) => (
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
                    Sub-Category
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
                        <CommandInput placeholder="Search sub-categories..." />
                        <CommandList className="max-h-48 overflow-y-auto filter-dropdown">
                          <CommandEmpty>No sub-category found.</CommandEmpty>
                          <CommandGroup>
                            {filterOptions.subCategories.map((subCat) => (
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
                        <CommandList className="max-h-48 overflow-y-auto filter-dropdown">
                          <CommandEmpty>No class found.</CommandEmpty>
                          <CommandGroup>
                            {filterOptions.classes.map((cls) => (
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
                        <CommandList className="max-h-48 overflow-y-auto filter-dropdown">
                          <CommandEmpty>No sub-class found.</CommandEmpty>
                          <CommandGroup>
                            {filterOptions.subClasses.map((subCls) => (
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
                        <CommandList className="max-h-48 overflow-y-auto filter-dropdown">
                          <CommandEmpty>No SKU found.</CommandEmpty>
                          <CommandGroup>
                            {filterOptions.skus.map((skuItem) => (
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
              </div>
            </CardContent>
          </Card>

          {/* Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-6 mb-8 sm:mb-10 lg:mb-12">
            {adAnalyticsMetricsWithIcons.map((metric, index) => {
              const gradients = [
                'from-primary/20 via-primary/10 to-primary/5',
                'from-profit-green/20 via-profit-green/10 to-profit-green/5',
                'from-profit-blue/20 via-profit-blue/10 to-profit-blue/5',
                'from-secondary/20 via-secondary/10 to-secondary/5',
                'from-profit-purple/20 via-profit-purple/10 to-profit-purple/5',
                'from-profit-orange/20 via-profit-orange/10 to-profit-orange/5'
              ];
              const iconColors = ['text-primary', 'text-profit-green', 'text-profit-blue', 'text-secondary', 'text-profit-purple', 'text-profit-orange'];
              
              // Check if this is the underperformer metric
              const isUnderperformerMetric = metric.title.toLowerCase().includes('underperformer') || metric.title.toLowerCase().includes('issues');
              const isFilterActive = underperformerFilter === true;
              
              return (
                <Card 
                  key={metric.title} 
                  className={cn(
                    "group relative overflow-hidden bg-gradient-to-br from-card via-card to-card/60 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1",
                    isUnderperformerMetric && isFilterActive && "ring-2 ring-yellow-400 ring-offset-2"
                  )}
                  onClick={isUnderperformerMetric ? handleUnderperformerClick : undefined}
                  style={isUnderperformerMetric ? { cursor: 'pointer' } : {}}
                >
                  <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50 group-hover:opacity-70 transition-opacity duration-300", gradients[index % gradients.length])} />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/10 via-transparent to-transparent" />
                  
                  <CardContent className="p-2 sm:p-3 relative z-10">
                    <div className="flex items-start justify-between mb-2 sm:mb-3">
                      <div className={cn("p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm border border-border/50 group-hover:scale-110 transition-transform duration-300", iconColors[index % iconColors.length])}>
                        {metric.icon}
                      </div>
                      {metric.change && (
                        <div className={cn(
                          "flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-[10px] font-bold backdrop-blur-sm border",
                          colorMap[metric.changeType.arrowColor] || "bg-muted/20 text-muted-foreground border-muted/30"
                        )}>
                          {metric.changeType.arrow === 'up' ? (
                            <TrendingUp className="h-2.5 w-2.5" />
                          ) : (
                            <TrendingDown className="h-2.5 w-2.5" />
                          )}
                          {metric.change}
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-semibold text-muted-foreground tracking-wide">
                          {metric.title}
                        </h3>
                        {isUnderperformerMetric && (
                          <div className="p-1 rounded-full bg-yellow-100/50 dark:bg-yellow-900/30">
                            <Info className="h-3 w-3 text-yellow-600 dark:text-yellow-400" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-1.5 sm:space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-muted-foreground bg-background/60 px-1 py-0.5 rounded-md">
                            Current
                          </span>
                          <span className="text-sm sm:text-base font-black bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                            {metric.current}
                          </span>
                        </div>
                        {metric.last !== "-" && (
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground bg-background/40 px-1 py-0.5 rounded-md">
                              Previous
                            </span>
                            <span className="text-xs font-semibold text-muted-foreground">
                              {metric.last}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Products Matrix View */}
          <Card className="bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm border-0 shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 rounded-lg" />
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 sm:pb-6 relative gap-4 sm:gap-0">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2 sm:p-3 rounded-xl bg-gradient-to-br from-profit-green/20 to-profit-green/5 border border-profit-green/20">
                  <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-profit-green" />
                </div>
                <div>
                  <CardTitle className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-primary to-foreground bg-clip-text text-transparent">
                    Products Matrix View
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    {totalItems} SKUs analyzed
                    {underperformerFilter === true && (
                      <Badge variant="secondary" className="ml-2 bg-yellow-100 text-yellow-700 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-600">
                        <div className="w-2 h-2 rounded-full bg-yellow-500 mr-1" />
                        Underperformer Filter Active
                      </Badge>
                    )}
                  </p>
                </div>
              </div>
              <Button 
                variant="outline" 
                onClick={handleExportMatrix} 
                className="h-8 sm:h-9 bg-card/80 backdrop-blur-sm border-muted-foreground/30 hover:border-muted-foreground/50 hover:bg-muted/20 transition-all duration-200 text-sm sm:text-base text-muted-foreground hover:text-foreground"
              >
                <Download className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Export Matrix</span>
                <span className="sm:hidden">Export</span>
              </Button>
            </CardHeader>
            <CardContent className="relative">
              {/* Enhanced Table with Fixed Header and Horizontal Scroll */}
              <div className="rounded-xl border border-border/50 overflow-hidden bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="sticky top-0 z-10">
                      <TableRow className="bg-gradient-to-r from-muted/80 via-muted/60 to-muted/80 border-b border-border/50">
                        <TableHead 
                          className="whitespace-nowrap font-bold text-foreground/90 py-3 sm:py-4 text-xs sm:text-sm bg-muted/80 backdrop-blur-sm cursor-pointer hover:bg-muted/90 transition-colors duration-200"
                          onClick={() => handleSort('sku')}
                        >
                          <div className="flex items-center justify-between">
                          SKU Name
                            <SortIcon column="sku" />
                          </div>
                        </TableHead>
                        <TableHead 
                          className="whitespace-nowrap font-bold text-foreground/90 text-xs sm:text-sm bg-muted/80 backdrop-blur-sm cursor-pointer hover:bg-muted/90 transition-colors duration-200"
                          onClick={() => handleSort('salesVelocity')}
                        >
                          <div className="flex items-center justify-between">
                          Sales Velocity
                            <SortIcon column="salesVelocity" />
                          </div>
                        </TableHead>
                        <TableHead 
                          className="whitespace-nowrap font-bold text-foreground/90 text-xs sm:text-sm bg-muted/80 backdrop-blur-sm cursor-pointer hover:bg-muted/90 transition-colors duration-200"
                          onClick={() => handleSort('revenue')}
                        >
                          <div className="flex items-center justify-between">
                          Revenue
                            <SortIcon column="revenue" />
                          </div>
                        </TableHead>
                        <TableHead 
                          className="whitespace-nowrap font-bold text-foreground/90 text-xs sm:text-sm bg-muted/80 backdrop-blur-sm cursor-pointer hover:bg-muted/90 transition-colors duration-200"
                          onClick={() => handleSort('adSpend')}
                        >
                          <div className="flex items-center justify-between">
                          Ad Spend
                            <SortIcon column="adSpend" />
                          </div>
                        </TableHead>
                        <TableHead 
                          className="whitespace-nowrap font-bold text-foreground/90 text-xs sm:text-sm bg-muted/80 backdrop-blur-sm cursor-pointer hover:bg-muted/90 transition-colors duration-200"
                          onClick={() => handleSort('acos')}
                        >
                          <div className="flex items-center justify-between">
                          ACOS
                            <SortIcon column="acos" />
                          </div>
                        </TableHead>
                        <TableHead 
                          className="whitespace-nowrap font-bold text-foreground/90 text-xs sm:text-sm bg-muted/80 backdrop-blur-sm cursor-pointer hover:bg-muted/90 transition-colors duration-200"
                          onClick={() => handleSort('roas')}
                        >
                          <div className="flex items-center justify-between">
                          ROAS
                            <SortIcon column="roas" />
                          </div>
                        </TableHead>
                        <TableHead 
                          className="whitespace-nowrap font-bold text-foreground/90 text-xs sm:text-sm bg-muted/80 backdrop-blur-sm cursor-pointer hover:bg-muted/90 transition-colors duration-200"
                          onClick={() => handleSort('tacos')}
                        >
                          <div className="flex items-center justify-between">
                          TACOS
                            <SortIcon column="tacos" />
                          </div>
                        </TableHead>
                        <TableHead 
                          className="whitespace-nowrap font-bold text-foreground/90 text-xs sm:text-sm bg-muted/80 backdrop-blur-sm cursor-pointer hover:bg-muted/90 transition-colors duration-200"
                          onClick={() => handleSort('convRate')}
                        >
                          <div className="flex items-center justify-between">
                          Conv Rate
                            <SortIcon column="convRate" />
                          </div>
                        </TableHead>
                        <TableHead 
                          className="whitespace-nowrap font-bold text-foreground/90 text-xs sm:text-sm bg-muted/80 backdrop-blur-sm cursor-pointer hover:bg-muted/90 transition-colors duration-200"
                          onClick={() => handleSort('impressions')}
                        >
                          <div className="flex items-center justify-between">
                          Impressions
                            <SortIcon column="impressions" />
                          </div>
                        </TableHead>
                        <TableHead className="whitespace-nowrap font-bold text-foreground/90 text-xs sm:text-sm bg-muted/80 backdrop-blur-sm">Campaigns</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center py-8 sm:py-12">
                          <div className="flex flex-col items-center gap-2 sm:gap-3">
                            <div className="p-3 sm:p-4 rounded-full bg-primary/10">
                              <RefreshCw className="h-5 w-5 sm:h-6 sm:w-6 animate-spin text-primary" />
                            </div>
                            <span className="text-sm sm:text-base text-muted-foreground font-medium">Loading analytics data...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (Array.isArray(allData) ? allData.length : 0) === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center py-8 sm:py-12">
                          <div className="flex flex-col items-center gap-2 sm:gap-3">
                            <div className="p-3 sm:p-4 rounded-full bg-muted/20">
                              <Package className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
                            </div>
                            <span className="text-sm sm:text-base text-muted-foreground font-medium">No data found matching your filters</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      getSortedData().slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((item, index) => (
                        <TableRow key={index} className="border-b border-border/30">
                          <TableCell className="font-bold py-3 sm:py-4">
                          <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-2">
                                {item.underperformer && (
                                  <div className="flex items-center justify-center w-5 h-5 rounded-full bg-yellow-100 border-2 border-yellow-400 dark:bg-yellow-900/30 dark:border-yellow-500">
                                    <span className="text-yellow-600 dark:text-yellow-400 text-xs font-bold">!</span>
                                  </div>
                                )}
                                <span className="text-primary text-sm sm:text-base">{item.sku}</span>
                              </div>
                              <Badge variant="secondary" className="text-xs w-fit bg-blue-100/20 text-blue-300 border-blue-300/30 hover:bg-blue-100/20 dark:bg-blue-900/30 dark:text-blue-200 dark:border-blue-200/30">
                                {item.category || 'N/A'}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="py-3 sm:py-4">
                            {formatSalesVelocity(item.salesVelocity)}
                          </TableCell>
                          <TableCell className="py-3 sm:py-4">
                            {formatRevenueWithUnits(item.revenue, item.unitSold)}
                          </TableCell>
                          <TableCell className="py-3 sm:py-4">
                            {formatDataDisplay(item.adSpend)}
                          </TableCell>
                          <TableCell className="py-3 sm:py-4">
                            {formatDataDisplay(item.acos)}
                          </TableCell>
                          <TableCell className="py-3 sm:py-4">
                            {formatDataDisplay(item.roas)}
                          </TableCell>
                          <TableCell className="py-3 sm:py-4">
                            {formatDataDisplay(item.tacos)}
                          </TableCell>
                          <TableCell className="py-3 sm:py-4">
                            {formatDataDisplay(item.convRate)}
                          </TableCell>
                          <TableCell className="py-3 sm:py-4">
                            {formatDataDisplay(item.impressions)}
                          </TableCell>
                          <TableCell className="py-3 sm:py-4">
                            <Button
                              variant="ghost"
                              className="h-auto p-0 hover:bg-transparent group"
                              onClick={() => handleCampaignClick(item.sku)}
                              disabled={campaignLoading === item.sku}
                            >
                              <Badge 
                                variant="outline" 
                                className={cn(
                                  "text-xs transition-all duration-200 cursor-pointer group-hover:scale-105",
                                  campaignLoading === item.sku
                                    ? "bg-primary/20 text-primary border-primary/40"
                                    : "bg-gradient-to-r from-primary/10 to-primary/5 hover:from-primary/20 hover:to-primary/10 border-primary/30 text-primary"
                                )}
                              >
                                {campaignLoading === item.sku ? (
                                  <div className="flex items-center gap-1">
                                    <RefreshCw className="h-3 w-3 animate-spin" />
                                    <span className="hidden sm:inline text-xs sm:text-sm">Loading...</span>
                                    <span className="sm:hidden text-xs">...</span>
                                  </div>
                                ) : (
                                  <span className="text-xs sm:text-sm">{item.campaigns}</span>
                                )}
                              </Badge>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>

                {/* Enhanced Pagination */}
                {totalPages > 1 && (
                  <div className="p-2 sm:p-4 lg:p-6">
                    <CustomPagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                      itemsPerPage={itemsPerPage}
                      totalItems={totalItems}
                    />
                  </div>
                )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Campaign Details Modal */}
      <CampaignDetailsModal
        isOpen={campaignModalOpen}
        onClose={() => setCampaignModalOpen(false)}
        campaigns={campaignDetails}
        skuTitle={selectedSku}
        isLoading={campaignLoading === selectedSku}
      />
    </div>
  );
}