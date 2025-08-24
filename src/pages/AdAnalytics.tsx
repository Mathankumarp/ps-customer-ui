import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { CampaignDetailsModal } from "@/components/modals/CampaignDetailsModal";
import { Pagination, CustomPagination } from "@/components/ui/pagination";
import { Download, RefreshCw, TrendingUp, TrendingDown, IndianRupee, Package, Target, Zap, AlertTriangle, BarChart3, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { dashboardApi } from "@/lib/api";
import { AdAnalyticsData, AdAnalyticsMetric, AdAnalyticsResponse, CampaignDetails } from "@/types/adAnalytics";

// Extended AdAnalyticsMetric with icon
interface AdAnalyticsMetricWithIcon extends AdAnalyticsMetric {
  icon: React.ReactNode;
}

export function AdAnalytics() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('ad-analytics');
  const [availableCurrencies, setAvailableCurrencies] = useState<string[]>(['INR', 'USD', 'EUR']);
  const [currency, setCurrency] = useState("INR");
  const [currencySelected, setCurrencySelected] = useState(false);
  const [productType, setProductType] = useState("All Types");
  const [category, setCategory] = useState("All Categories");
  const [subCategory, setSubCategory] = useState("All Sub-Categories");
  const [classFilter, setClassFilter] = useState("All Classes");
  const [subClass, setSubClass] = useState("All Sub-Classes");
  const [sku, setSku] = useState("All SKUs");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchInput, setSearchInput] = useState(""); // New state for input field
  const [currentPage, setCurrentPage] = useState(1);
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [selectedSku, setSelectedSku] = useState("");
  const [adAnalyticsData, setAdAnalyticsData] = useState<AdAnalyticsData[]>([]);
  const [adAnalyticsMetrics, setAdAnalyticsMetrics] = useState<AdAnalyticsMetric[]>([]);
  const [campaignDetails, setCampaignDetails] = useState<CampaignDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  
  // Frontend pagination state
  const [allData, setAllData] = useState<AdAnalyticsData[]>([]);
  const [currentPageData, setCurrentPageData] = useState<AdAnalyticsData[]>([]);
  
  // Dynamic filter options from backend data
  const [filterOptions, setFilterOptions] = useState({
    productTypes: ['All Types'],
    categories: ['All Categories'],
    subCategories: ['All Sub-Categories'],
    classes: ['All Classes'],
    subClasses: ['All Sub-Classes'],
    skus: ['All SKUs']
  });
  
  const { toast } = useToast();

  const lastUpdated = format(new Date(), "M/d/yyyy h:mm:ss a");
  const itemsPerPage = 20;

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Update current page data when allData or currentPage changes
  useEffect(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageData = allData.slice(startIndex, endIndex);
    setCurrentPageData(pageData);
  }, [allData, currentPage, itemsPerPage]);

  // Load dashboard currencies on component mount
  const loadDashboardCurrencies = async () => {
    try {
      const response = await dashboardApi.getDashboardCurrency();
      console.log('Dashboard currency response:', response);
      setAvailableCurrencies(response.currencies || ['INR', 'USD', 'EUR']);
      if (response.defaultCurrency && !response.currencies.includes(currency)) {
        setCurrency(response.defaultCurrency);
      }
      // Set currency as selected since we have a default currency
      setCurrencySelected(true);
    } catch (error) {
      console.error('Failed to load dashboard currencies:', error);
      // Keep existing currencies as fallback
      setCurrencySelected(true); // Set as selected even with fallback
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
          subCategory: subCategory !== "All Sub-Categories" ? subCategory : undefined,
          class: classFilter !== "All Classes" ? classFilter : undefined,
          subClass: subClass !== "All Sub-Classes" ? subClass : undefined,
          sku: sku !== "All SKUs" ? sku : undefined,
        }
      });

      // Store all data locally
      setAllData(response.data || []);
      setAdAnalyticsMetrics(response.metrics || []);
      setTotalItems(response.data?.length || 0);
      
      // Calculate total pages based on local data
      const calculatedTotalPages = Math.ceil((response.data?.length || 0) / itemsPerPage);
      setTotalPages(calculatedTotalPages);
      
      // Extract filter options from the data
      if (response.data && response.data.length > 0) {
        const uniqueProductTypes = [...new Set(response.data.map(item => item.productType).filter(Boolean))] as string[];
        const uniqueCategories = [...new Set(response.data.map(item => item.category).filter(Boolean))] as string[];
        const uniqueSubCategories = [...new Set(response.data.map(item => item.subCategory).filter(Boolean))] as string[];
        const uniqueClasses = [...new Set(response.data.map(item => item.class).filter(Boolean))] as string[];
        const uniqueSubClasses = [...new Set(response.data.map(item => item.subClass).filter(Boolean))] as string[];
        const uniqueSkus = [...new Set(response.data.map(item => item.sku).filter(Boolean))] as string[];

        setFilterOptions({
          productTypes: ['All Types', ...uniqueProductTypes],
          categories: ['All Categories', ...uniqueCategories],
          subCategories: ['All Sub-Categories', ...uniqueSubCategories],
          classes: ['All Classes', ...uniqueClasses],
          subClasses: ['All Sub-Classes', ...uniqueSubClasses],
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
    try {
      const response = await dashboardApi.getCampaignDetails(skuName, currency.toLowerCase());
      console.log('Campaign details response:', response);
      setCampaignDetails(response.data.campaigns);
    } catch (error) {
      console.error('Failed to load campaign details:', error);
      toast({
        title: "Error loading campaigns",
        description: "Failed to load campaign details",
        variant: "destructive",
      });
    }
  };

  // Load currencies on component mount
  useEffect(() => {
    loadDashboardCurrencies();
  }, []);

  // Load data only after currency selection and when filters change
  useEffect(() => {
    if (currencySelected) {
    loadAdAnalyticsData();
    }
  }, [currencySelected, searchTerm, productType, category, subCategory, classFilter, subClass, sku]);

  // Handle currency change
  const handleCurrencyChange = (newCurrency: string) => {
    setCurrency(newCurrency);
    setCurrencySelected(true);
    // Directly call API with new currency instead of relying on useEffect
    setTimeout(() => {
      loadAdAnalyticsDataWithCurrency(newCurrency);
    }, 0);
  };

  // Helper function to format data in Month/Week structure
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

  // Sorting state and functions
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: 'asc' | 'desc';
  } | null>(null);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortedData = () => {
    if (!sortConfig) return allData;

    return [...allData].sort((a, b) => {
      let aValue: any = a[sortConfig.key as keyof AdAnalyticsData];
      let bValue: any = b[sortConfig.key as keyof AdAnalyticsData];

      // Handle numeric values
      if (typeof aValue === 'string' && aValue.includes('₹')) {
        aValue = parseFloat(aValue.replace(/[₹,]/g, ''));
        bValue = parseFloat(bValue.replace(/[₹,]/g, ''));
      } else if (typeof aValue === 'string' && aValue.includes('%')) {
        aValue = parseFloat(aValue.replace('%', ''));
        bValue = parseFloat(bValue.replace('%', ''));
      } else if (typeof aValue === 'string' && aValue.includes('x')) {
        aValue = parseFloat(aValue.replace('x', ''));
        bValue = parseFloat(bValue.replace('x', ''));
      }

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  };

  const SortIcon = ({ columnKey }: { columnKey: string }) => {
    if (sortConfig?.key !== columnKey) {
      return <span className="ml-1 text-muted-foreground">↕</span>;
    }
    return sortConfig.direction === 'asc' ? 
      <span className="ml-1 text-primary">↑</span> : 
      <span className="ml-1 text-primary">↓</span>;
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

  const handleRefresh = () => {
    loadAdAnalyticsData();
    toast({
      title: "Dashboard refreshed",
      description: "Ad Analytics data has been updated",
    });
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
            
            // Remove currency symbols and clean up
            const current = currentPart.replace(/[₹$€,]/g, '').trim();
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
            
            // Remove units/day and clean up
            const current = currentPart.replace(/\s*units\/day/g, '').trim();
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
            
            const yesterday = yesterdayPart.replace(/\s*units\/day/g, '').trim();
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
      description: "Ad Analytics data exported to CSV with Current/Last values separated",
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
      <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      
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
        "transition-all duration-300 ease-in-out pt-8 pb-8 px-8",
        sidebarCollapsed ? "md:ml-16" : "md:ml-64",
        "bg-gradient-to-br from-background via-background to-muted/30 min-h-[calc(100vh-3.5rem)] relative overflow-hidden"
      )}>
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 pointer-events-none" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl opacity-30 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full blur-3xl opacity-30 pointer-events-none" />
        
        <div className="relative z-10">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-12">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 backdrop-blur-sm border border-primary/20">
                  <BarChart3 className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-foreground to-primary/70 bg-clip-text text-transparent">
                    Ad Analytics Dashboard
                  </h1>
                  <p className="text-muted-foreground mt-1 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-profit-green animate-pulse" />
                    Last updated: {lastUpdated}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3 mt-6 md:mt-0">
              <Select value={currency} onValueChange={handleCurrencyChange}>
                <SelectTrigger className="w-24 h-11 bg-card/80 backdrop-blur-sm border-primary/20 hover:border-primary/40 transition-colors duration-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableCurrencies.map(curr => (
                    <SelectItem key={curr} value={curr}>{curr}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button 
                variant="outline" 
                onClick={handleExportCSV} 
                className="h-11 bg-card/80 backdrop-blur-sm border-primary/20 hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              
              <Button 
                variant="default" 
                onClick={handleRefresh} 
                className="h-11 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
             </div>
           </div>

           {/* Hierarchical Filters */}
          <Card className="mb-10 bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 rounded-lg" />
            <CardHeader className="pb-6 relative">
              <CardTitle className="text-xl font-bold flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
                  <Target className="h-5 w-5 text-primary" />
                </div>
                <span className="bg-gradient-to-r from-primary to-foreground bg-clip-text text-transparent">
                  Smart Filters
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
                <div className="group">
                  <label className="text-sm font-semibold text-muted-foreground mb-3 block flex items-center gap-2">
                    <div className="w-1 h-4 bg-primary rounded-full" />
                    Product Type
                  </label>
                  <Select value={productType} onValueChange={setProductType}>
                    <SelectTrigger className="h-12 bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.productTypes.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="group">
                  <label className="text-sm font-semibold text-muted-foreground mb-3 block flex items-center gap-2">
                    <div className="w-1 h-4 bg-chart-2 rounded-full" />
                    Category
                  </label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="h-12 bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.categories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="group">
                  <label className="text-sm font-semibold text-muted-foreground mb-3 block flex items-center gap-2">
                    <div className="w-1 h-4 bg-chart-3 rounded-full" />
                    Sub-Category
                  </label>
                  <Select value={subCategory} onValueChange={setSubCategory}>
                    <SelectTrigger className="h-12 bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.subCategories.map(subCat => (
                        <SelectItem key={subCat} value={subCat}>{subCat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="group">
                  <label className="text-sm font-semibold text-muted-foreground mb-3 block flex items-center gap-2">
                    <div className="w-1 h-4 bg-chart-4 rounded-full" />
                    Class
                  </label>
                  <Select value={classFilter} onValueChange={setClassFilter}>
                    <SelectTrigger className="h-12 bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.classes.map(cls => (
                        <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="group">
                  <label className="text-sm font-semibold text-muted-foreground mb-3 block flex items-center gap-2">
                    <div className="w-1 h-4 bg-chart-5 rounded-full" />
                    Sub-Class
                  </label>
                  <Select value={subClass} onValueChange={setSubClass}>
                    <SelectTrigger className="h-12 bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.subClasses.map(subCls => (
                        <SelectItem key={subCls} value={subCls}>{subCls}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="group">
                  <label className="text-sm font-semibold text-muted-foreground mb-3 block flex items-center gap-2">
                    <div className="w-1 h-4 bg-secondary rounded-full" />
                    SKU
                  </label>
                  <Select value={sku} onValueChange={setSku}>
                    <SelectTrigger className="h-12 bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 transition-all duration-200 group-hover:shadow-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.skus.map(skuItem => (
                        <SelectItem key={skuItem} value={skuItem}>{skuItem}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-12">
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
              
              return (
                <Card key={metric.title} className="group relative overflow-hidden bg-gradient-to-br from-card via-card to-card/60 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1">
                  <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50 group-hover:opacity-70 transition-opacity duration-300", gradients[index % gradients.length])} />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/10 via-transparent to-transparent" />
                  
                  <CardContent className="p-6 relative z-10">
                    <div className="flex items-start justify-between mb-6">
                      <div className={cn("p-3 rounded-xl bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm border border-border/50 group-hover:scale-110 transition-transform duration-300", iconColors[index % iconColors.length])}>
                        {metric.icon}
                      </div>
                      {metric.change && (
                        <div className={cn(
                          "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-sm border",
                          metric.changeType === 'increase' 
                            ? "bg-profit-green/20 text-profit-green border-profit-green/30" 
                            : "bg-profit-red/20 text-profit-red border-profit-red/30"
                        )}>
                          {metric.changeType === 'increase' ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                          {metric.change}
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="text-sm font-semibold text-muted-foreground tracking-wide">
                        {metric.title}
                      </h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-muted-foreground bg-background/60 px-2 py-1 rounded-md">
                            Current
                          </span>
                          <span className="text-2xl font-black bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                            {metric.current}
                          </span>
                        </div>
                        {metric.last !== "-" && (
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground bg-background/40 px-2 py-1 rounded-md">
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
            })}
          </div>

          {/* Products Matrix View */}
          <Card className="bg-gradient-to-br from-card via-card to-card/80 backdrop-blur-sm border-0 shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 rounded-lg" />
            <CardHeader className="flex flex-row items-center justify-between pb-6 relative">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-profit-green/20 to-profit-green/5 border border-profit-green/20">
                  <TrendingUp className="h-6 w-6 text-profit-green" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-foreground bg-clip-text text-transparent">
                    Products Matrix View
                  </CardTitle>
                  <p className="text-muted-foreground mt-1 flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    {totalItems} SKUs analyzed
                  </p>
                </div>
              </div>
              <Button 
                variant="outline" 
                onClick={handleExportMatrix} 
                className="h-11 bg-background/60 backdrop-blur-sm border-primary/20 hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
              >
                <Download className="h-4 w-4 mr-2" />
                Export Matrix
              </Button>
            </CardHeader>
            <CardContent className="relative">
              {/* Search */}
              {/* <div className="mb-8">
                <div className="flex gap-3 max-w-md">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                      <Package className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <Input
                      placeholder="Search SKUs..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          setSearchTerm(searchInput);
                          setCurrentPage(1); // Reset to first page when searching
                        }
                      }}
                      className="pl-10 h-12 bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 focus:border-primary transition-all duration-200"
                    />
                  </div>
                  <Button
                    onClick={() => {
                      setSearchTerm(searchInput);
                      setCurrentPage(1); // Reset to first page when searching
                    }}
                    size="sm"
                    className="h-12 w-12 p-0 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all duration-200"
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                  {searchInput && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchInput("");
                        setSearchTerm("");
                        setCurrentPage(1);
                      }}
                      className="h-12 w-12 p-0 bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div> */}

              {/* Enhanced Table */}
              <div className="rounded-xl border border-border/50 overflow-hidden bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-muted/80 via-muted/60 to-muted/80 border-b border-border/50">
                      <TableHead 
                        className="whitespace-nowrap font-bold text-foreground/90 py-4 cursor-pointer hover:bg-muted/70 transition-colors"
                        onClick={() => handleSort('sku')}
                      >
                        <div className="flex items-center">
                          SKU Name
                          <SortIcon columnKey="sku" />
                        </div>
                      </TableHead>
                      <TableHead 
                        className="whitespace-nowrap font-bold text-foreground/90 cursor-pointer hover:bg-muted/70 transition-colors"
                        onClick={() => handleSort('salesVelocity')}
                      >
                        <div className="flex items-center">
                          Sales Velocity
                          <SortIcon columnKey="salesVelocity" />
                        </div>
                      </TableHead>
                      <TableHead 
                        className="whitespace-nowrap font-bold text-foreground/90 cursor-pointer hover:bg-muted/70 transition-colors"
                        onClick={() => handleSort('revenue')}
                      >
                        <div className="flex items-center">
                          Revenue
                          <SortIcon columnKey="revenue" />
                        </div>
                      </TableHead>
                      <TableHead 
                        className="whitespace-nowrap font-bold text-foreground/90 cursor-pointer hover:bg-muted/70 transition-colors"
                        onClick={() => handleSort('adSpend')}
                      >
                        <div className="flex items-center">
                          Ad Spend
                          <SortIcon columnKey="adSpend" />
                        </div>
                      </TableHead>
                      <TableHead 
                        className="whitespace-nowrap font-bold text-foreground/90 cursor-pointer hover:bg-muted/70 transition-colors"
                        onClick={() => handleSort('acos')}
                      >
                        <div className="flex items-center">
                          ACOS
                          <SortIcon columnKey="acos" />
                        </div>
                      </TableHead>
                      <TableHead 
                        className="whitespace-nowrap font-bold text-foreground/90 cursor-pointer hover:bg-muted/70 transition-colors"
                        onClick={() => handleSort('roas')}
                      >
                        <div className="flex items-center">
                          ROAS
                          <SortIcon columnKey="roas" />
                        </div>
                      </TableHead>
                      <TableHead 
                        className="whitespace-nowrap font-bold text-foreground/90 cursor-pointer hover:bg-muted/70 transition-colors"
                        onClick={() => handleSort('tacos')}
                      >
                        <div className="flex items-center">
                          TACOS
                          <SortIcon columnKey="tacos" />
                        </div>
                      </TableHead>
                      <TableHead 
                        className="whitespace-nowrap font-bold text-foreground/90 cursor-pointer hover:bg-muted/70 transition-colors"
                        onClick={() => handleSort('convRate')}
                      >
                        <div className="flex items-center">
                          Conv Rate
                          <SortIcon columnKey="convRate" />
                        </div>
                      </TableHead>
                      <TableHead 
                        className="whitespace-nowrap font-bold text-foreground/90 cursor-pointer hover:bg-muted/70 transition-colors"
                        onClick={() => handleSort('impressions')}
                      >
                        <div className="flex items-center">
                          Impressions
                          <SortIcon columnKey="impressions" />
                        </div>
                      </TableHead>
                      <TableHead className="whitespace-nowrap font-bold text-foreground/90">Campaigns</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center py-12">
                          <div className="flex flex-col items-center gap-3">
                            <div className="p-4 rounded-full bg-primary/10">
                              <RefreshCw className="h-6 w-6 animate-spin text-primary" />
                            </div>
                            <span className="text-muted-foreground font-medium">Loading analytics data...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : allData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center py-12">
                          <div className="flex flex-col items-center gap-3">
                            <div className="p-4 rounded-full bg-muted/20">
                              <Package className="h-6 w-6 text-muted-foreground" />
                            </div>
                            <span className="text-muted-foreground font-medium">No data found matching your filters</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      getSortedData().slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((item, index) => (
                        <TableRow key={index} className="border-b border-border/30">
                          <TableCell className="font-bold py-4">
                            <div className="flex items-center gap-2">
                              <span className="text-primary">{item.sku}</span>
                              <Badge variant="secondary" className="text-xs bg-secondary/20 text-secondary border-secondary/30">
                                {item.category || 'N/A'}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            {formatSalesVelocity(item.salesVelocity)}
                          </TableCell>
                          <TableCell className="py-4">
                            {formatDataDisplay(item.revenue)}
                          </TableCell>
                          <TableCell className="py-4">
                            {formatDataDisplay(item.adSpend)}
                          </TableCell>
                          <TableCell className="py-4">
                            {formatDataDisplay(item.acos)}
                          </TableCell>
                          <TableCell className="py-4">
                            {formatDataDisplay(item.roas)}
                          </TableCell>
                          <TableCell className="py-4">
                            {formatDataDisplay(item.tacos)}
                          </TableCell>
                          <TableCell className="py-4">
                            {formatDataDisplay(item.convRate)}
                          </TableCell>
                          <TableCell className="py-4">
                            {formatDataDisplay(item.impressions)}
                          </TableCell>
                          <TableCell className="py-4">
                            <Button
                              variant="ghost"
                              className="h-auto p-0 hover:bg-transparent group"
                              onClick={() => handleCampaignClick(item.sku)}
                            >
                              <Badge 
                                variant="outline" 
                                className="text-xs bg-gradient-to-r from-primary/10 to-primary/5 hover:from-primary/20 hover:to-primary/10 border-primary/30 text-primary transition-all duration-200 cursor-pointer group-hover:scale-105"
                              >
                                {item.campaigns}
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
                  <CustomPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                    itemsPerPage={itemsPerPage}
                    totalItems={totalItems}
                  />
                )}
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
      />
    </div>
  );
}