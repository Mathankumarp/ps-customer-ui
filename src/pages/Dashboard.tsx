import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { SearchAndFilters } from "@/components/filters/SearchAndFilters";
import { MetricCard } from "@/components/cards/MetricCard";
import { PerformanceTable } from "@/components/tables/PerformanceTable";
import { PaginatedPerformanceTable } from "@/components/tables/PaginatedPerformanceTable";
import { EnhancedPerformanceTable } from "@/components/tables/EnhancedPerformanceTable";
import { TacosRoasChart } from "@/components/charts/TacosRoasChart";
import { AdSpendChart } from "@/components/charts/AdSpendChart";
import { FilterableIssuesPanel } from "@/components/panels/FilterableIssuesPanel";
import { FilterableTacosBucketsPanel } from "@/components/panels/FilterableTacosBucketsPanel";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { FloatingActionButton } from "@/components/ui/FloatingActionButton";
import { ActiveFiltersModal } from "@/components/modals/ActiveFiltersModal";
import { useDashboardStore } from "@/store/dashboard";
import { dashboardApi } from "@/lib/api";
import { generateMockSKUData, generateMockCategoryData, generateMockProductData } from "@/lib/mockData";
import { 
  generateEnhancedSKUData, 
  generateEnhancedCategoryData, 
  generateEnhancedSubCategoryData, 
  generateEnhancedClassData, 
  generateEnhancedSubClassData,
  EnhancedPerformanceData
} from "@/lib/enhancedMockData";
import { DollarSign, TrendingUp, Package, Target, Zap, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

import { format } from 'date-fns';

export function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [appliedFilter, setAppliedFilter] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isApplyingFilter, setIsApplyingFilter] = useState(false);
  const [showFiltersModal, setShowFiltersModal] = useState(false);
  const [pendingFilters, setPendingFilters] = useState({
    categories: [] as string[],
    subCategories: [] as string[],
    productTypes: [] as string[],
    currency: [] as string[],
    search: '' as string,
    dateRange: undefined as { from: Date; to?: Date } | undefined,
  });
  const [activeFilters, setActiveFilters] = useState({
    categories: [] as string[],
    subCategories: [] as string[],
    productTypes: [] as string[],
    currency: [] as string[], // Remove hardcoded currency, start with empty array
    search: '' as string, // Add search field to activeFilters
    dateRange: undefined as { from: Date; to?: Date } | undefined, // Add dateRange field to activeFilters
  });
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
  const { data, setData, isLoading, setLoading } = useDashboardStore();
  const { toast } = useToast();

  // Load filter from URL on mount
  useEffect(() => {
    const issueFilter = searchParams.get('issueFilter');
    const tacosFilter = searchParams.get('tacosFilter');
    
    if (issueFilter || tacosFilter) {
      setActiveFilter(issueFilter || tacosFilter);
    }
  }, [searchParams]);

  // Initial data load only - no dependencies on filters
  useEffect(() => {
    const loadInitialDashboardData = async () => {
      setLoading(true);
      try {
        // First, ensure we have the default currency set
        const filterOptions = await dashboardApi.getFilterOptions();
        setFilterOptions(filterOptions);
        console.log('📊 Filter options loaded:', filterOptions);
        
        // Set default currency if none is set
        let defaultCurrency = '';
        if (filterOptions.currencies && filterOptions.currencies.length > 0 && activeFilters.currency.length === 0) {
          defaultCurrency = filterOptions.currencies[0];
          console.log('💰 Setting default currency:', defaultCurrency);
          setActiveFilters(prev => ({
            ...prev,
            currency: [defaultCurrency]
          }));
          setPendingFilters(prev => ({
            ...prev,
            currency: [defaultCurrency]
          }));
        }
        
        // Now load dashboard data with the currency filter
        let dashboardData;
        if (defaultCurrency) {
          // Use filtered API call with default currency
          console.log('🌐 Making API call with currency filter:', defaultCurrency);
          dashboardData = await dashboardApi.getDashboardDataWithFilters({
            currency: [defaultCurrency]
          });
        } else {
          // Fallback to unfiltered call if no currency available
          console.log('⚠️ No currency available, using unfiltered API call');
          dashboardData = await dashboardApi.getDashboardData();
        }
        
        setData(dashboardData);
        
        // Show notification if using fallback data
        if (!dashboardData.isLiveData) {
          console.warn('📊 Dashboard loaded with offline data - Live API unavailable');
        } else {
          console.log('📊 Dashboard loaded with live data');
        }
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadInitialDashboardData();
  }, [setData, setLoading]);

  const metricIcons = [
    <DollarSign className="h-4 w-4" />,
    <TrendingUp className="h-4 w-4" />,
    <Package className="h-4 w-4" />,
    <Target className="h-4 w-4" />,
    <Zap className="h-4 w-4" />,
    <BarChart3 className="h-4 w-4" />,
  ];
  // Define filter arrays to properly identify filter types
  const ISSUE_FILTERS = ['high_tacos', 'zero_sales', 'low_roas', 'declining_sales', 'spend_without_sales'];
  const TACOS_FILTERS = ['No Spend', 'Up to 15%', '15% to 25%', '25% to 40%', '40% to 60%', 'TACOS 60+'];

  const handleFilterChange = async (filter: string | null) => {
    setActiveFilter(filter);
    setAppliedFilter(filter); // Set applied filter immediately since this is a direct filter change
    
    const newSearchParams = new URLSearchParams(searchParams);
    
    if (filter) {
      // Determine if it's an issue filter or TACOS bucket filter
      const isTacosFilter = TACOS_FILTERS.includes(filter);
      
      if (isTacosFilter) {
        newSearchParams.set('tacosFilter', filter);
        newSearchParams.delete('issueFilter');
      } else {
        newSearchParams.set('issueFilter', filter);
        newSearchParams.delete('tacosFilter');
      }
    } else {
      // Clear both filters if no filter is selected
      newSearchParams.delete('issueFilter');
      newSearchParams.delete('tacosFilter');
    }
    
    setSearchParams(newSearchParams);
    
    // Show applying filter toast
    setIsApplyingFilter(true);
    toast({
      title: "Applying filter...",
      description: filter ? `Filtering by: ${filter}` : "Clearing filters",
    });
    
    // Use the same refreshDashboardWithFilters function to ensure SearchAndFilters state is included
    // Create a filters object that includes the current activeFilters state
    const combinedFilters = {
        categories: activeFilters.categories,
        subCategories: activeFilters.subCategories,
        productTypes: activeFilters.productTypes,
        currency: activeFilters.currency,
      search: activeFilters.search,
      dateRange: activeFilters.dateRange,
      };
    console.log('Filter type:', filter && TACOS_FILTERS.includes(filter) ? 'TACOS' : 'Issue');
    console.log('Applying issues/tacos filter with combined filters:', combinedFilters);
    console.log('Active filter:', filter);
    console.log('Current activeFilters state:', activeFilters);
    console.log('Filter type:', filter && TACOS_FILTERS.includes(filter) ? 'TACOS' : 'Issue');

    // Trigger API call with combined filters and pass the filter parameter directly
    await refreshDashboardWithFilters(combinedFilters, filter);
  };

  const handleSearchChange = async (search: string) => {
    setSearchTerm(search);
    console.log('Search term updated:', search);
    
    // Don't make API call here - it will be handled by handleFiltersChange
  };

  // Function to refresh dashboard data with filters
  const refreshDashboardWithFilters = async (filters: {
    categories: string[];
    subCategories: string[];
    productTypes: string[];
    currency?: string[]; // Make currency optional
    dateRange?: { from: Date; to?: Date };
    search?: string; // Add search to the filter type
  }, activeFilter: string | null) => {
    try {
      // Convert filters to API format
      const filterParams = {
        categories: filters.categories,
        subCategories: filters.subCategories,
        productTypes: filters.productTypes,
        currency: filters.currency, // Pass currency as-is (undefined if not provided)
        dateRange: filters.dateRange?.from
          ? {
              startDate: format(new Date(filters.dateRange.from), "yyyy-MM-dd"),
              endDate: filters.dateRange.to
                ? format(new Date(filters.dateRange.to), "yyyy-MM-dd")
                : format(new Date(filters.dateRange.from), "yyyy-MM-dd"),
            }
          : undefined,
        search: filters.search, // Use search value from filters instead of searchTerm state
        // Include active Issues Overview and TACOS Buckets filters
        issueFilter: activeFilter && !TACOS_FILTERS.includes(activeFilter) ? activeFilter : undefined,
        tacosFilter: activeFilter && TACOS_FILTERS.includes(activeFilter) ? activeFilter : undefined
      };

      console.log('🌐 Sending API request with params:', filterParams);
      console.log('💰 Currency filter being sent:', filterParams.currency);
      console.log('🎯 Active filter state:', activeFilter);

      const dashboardData = await dashboardApi.getDashboardDataWithFilters(filterParams);
      setData(dashboardData);

      toast({
        title: "Search applied successfully",
        description: !dashboardData.isLiveData ? "No live data available" : "Live data updated",
      });
    } catch (error) {
      console.error('Failed to refresh dashboard with filters:', error);
      toast({
        title: "Search failed",
        description: "Failed to apply search. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsApplyingFilter(false);
    }
  };

  // Handle SKU click to automatically search for the clicked SKU
  const handleSkuClick = (sku: string) => {
    console.log('SKU clicked:', sku);
    
    // Update the search term in the SearchAndFilters component
    setSearchTerm(sku);
    
    // Update activeFilters with the new search term
    const updatedFilters = {
      ...activeFilters,
      search: sku
    };
    
    // Apply the search automatically
    handleFiltersChange(updatedFilters);
    
    // Show a toast notification
    toast({
      title: "SKU Search Applied",
      description: `Automatically searching for: ${sku}`,
    });
  };

  // Handle clearing SKU search
  const handleClearSkuSearch = () => {
    console.log('Clearing SKU search');
    
    // Clear the search term
    setSearchTerm('');
    
    // Update activeFilters to remove search
    const updatedFilters = {
      ...activeFilters,
      search: ''
    };
    
    // Apply the cleared filters
    handleFiltersChange(updatedFilters);
    
    // Show a toast notification
    toast({
      title: "SKU Search Cleared",
      description: "All SKU filters have been removed",
    });
  };

  // Handle opening filters modal
  const handleOpenFiltersModal = () => {
    // Initialize pending filters with current active filters
    setPendingFilters(activeFilters);
    setShowFiltersModal(true);
  };

  // Handle closing filters modal
  const handleCloseFiltersModal = () => {
    setShowFiltersModal(false);
  };

  // Handle updating filters (apply pending changes)
  const handleUpdateFilters = () => {
    console.log('Applying pending filter changes');
    
    // Set the applied filter to match the current active filter
    setAppliedFilter(activeFilter);
    
    // Apply the pending filters
    handleFiltersChange(pendingFilters);
    
    // Close the modal
    setShowFiltersModal(false);
    
    // Show a toast notification
    toast({
      title: "Filters Updated",
      description: "All pending filter changes have been applied",
    });
  };

  // Handle removing individual filters (now updates pending filters)
  const handleRemoveFilter = (filterType: keyof typeof activeFilters | 'issueFilter' | 'tacosFilter' | 'sku', value?: string) => {
    console.log('Removing filter:', filterType, value);
    
    let updatedPendingFilters = { ...pendingFilters };
    let updatedActiveFilter = activeFilter;
    
    switch (filterType) {
      case 'search':
      case 'sku': // Handle 'sku' as an alias for 'search'
        updatedPendingFilters.search = '';
        break;
      case 'dateRange':
        updatedPendingFilters.dateRange = undefined;
        break;
      case 'categories':
        if (value) {
          // Remove specific category value
          updatedPendingFilters.categories = updatedPendingFilters.categories.filter(cat => cat !== value);
        } else {
          // Remove entire categories filter
          updatedPendingFilters.categories = [];
        }
        break;
      case 'subCategories':
        if (value) {
          // Remove specific sub-category value
          updatedPendingFilters.subCategories = updatedPendingFilters.subCategories.filter(subCat => subCat !== value);
        } else {
          // Remove entire sub-categories filter
          updatedPendingFilters.subCategories = [];
        }
        break;
      case 'productTypes':
        if (value) {
          // Remove specific product type value
          updatedPendingFilters.productTypes = updatedPendingFilters.productTypes.filter(type => type !== value);
        } else {
          // Remove entire product types filter
          updatedPendingFilters.productTypes = [];
        }
        break;
      case 'currency':
        if (value) {
          // Remove specific currency value, but ensure at least one remains
          updatedPendingFilters.currency = updatedPendingFilters.currency.filter(curr => curr !== value);
          // If no currency left, set to first available option
          if (updatedPendingFilters.currency.length === 0) {
            // Get the first available currency from filter options
            const firstCurrency = filterOptions?.currencies?.[0];
            if (firstCurrency) {
              updatedPendingFilters.currency = [firstCurrency];
            }
          }
        } else {
          // Don't allow removing entire currency filter - set to first available option
          const firstCurrency = filterOptions?.currencies?.[0];
          if (firstCurrency) {
            updatedPendingFilters.currency = [firstCurrency];
          }
        }
        break;
      case 'issueFilter':
        updatedActiveFilter = null;
        break;
      case 'tacosFilter':
        updatedActiveFilter = null;
        break;
      default:
        break;
    }
    
    // Update pending filters
    setPendingFilters(updatedPendingFilters);
    
    // Update activeFilter state if it was changed
    if (updatedActiveFilter !== activeFilter) {
      setActiveFilter(updatedActiveFilter);
    }
    
    // Check if this was the last active filter and automatically apply if so
    // But don't auto-apply for issueFilter or tacosFilter - let user manually update
    const hasAnyActiveFilters = Object.values(updatedPendingFilters).some(value => 
      Array.isArray(value) ? value.length > 0 : !!value
    ) || updatedActiveFilter;
    
    if (!hasAnyActiveFilters && filterType !== 'issueFilter' && filterType !== 'tacosFilter') {
      // If no filters are active (except for issue/tacos filters), automatically apply the cleared filters
      console.log('Last filter removed, automatically applying cleared filters');
      handleFiltersChange(updatedPendingFilters);
    }
    
    // Show a toast notification
    const action = value ? `value "${value}" from` : 'entire';
    toast({
      title: "Filter Removed",
      description: `${action} ${filterType} filter has been removed from pending changes`,
    });
  };

  const handleFiltersChange = async (filters: {
    categories: string[];
    subCategories: string[];
    productTypes: string[];
    currency?: string[]; // Make currency optional
    dateRange?: { from: Date; to?: Date };
    search?: string; // Add search to the filter type
  }) => {
    console.log('🔄 handleFiltersChange called with filters:', filters);
    console.log('💰 Currency in filters:', filters.currency);
    console.log('📅 Date range in filters:', filters.dateRange);
    
    setActiveFilters({
      categories: filters.categories,
      subCategories: filters.subCategories,
      productTypes: filters.productTypes,
      currency: filters.currency || [], // Use empty array if currency not provided
      search: filters.search ?? '', // Use nullish coalescing to ensure search is always a string
      dateRange: filters.dateRange, // This can be undefined when cleared
    });
    console.log('SearchAndFilters applied:', filters);
    console.log('Search value from filters:', filters.search);
    console.log('Current active filter state:', activeFilter);
    console.log('Combined filter state:', {
      ...filters,
      activeFilter,
      hasActiveFilter: !!activeFilter
    });
    
    // Show applying filter toast
    setIsApplyingFilter(true);
    toast({
      title: "Applying filters...",
      description: "Updating dashboard with selected filters",
    });
    
    // Trigger API call with new filters and search value from filters
    // The activeFilter state will be automatically included by refreshDashboardWithFilters
    await refreshDashboardWithFilters(filters, activeFilter);
  };

  // Filter data based on search and filters
  const getFilteredData = (data: EnhancedPerformanceData[]) => {
    let filtered = [...data];

    // Apply search filter using activeFilters.search
    if (activeFilters.search) {
      const searchTerms = activeFilters.search.toLowerCase().split(',').map(term => term.trim());
      filtered = filtered.filter(item => 
        searchTerms.some(term => 
          item.sku.toLowerCase().includes(term) ||
          item.category.toLowerCase().includes(term) ||
          item.subCategory.toLowerCase().includes(term) ||
          item.class.toLowerCase().includes(term)
        )
      );
    }

    // Apply category filters
    if (activeFilters.categories.length > 0) {
      filtered = filtered.filter(item => 
        activeFilters.categories.some(cat => 
          item.category.toLowerCase().includes(cat.replace('-', ' '))
        )
      );
    }

    // Apply sub-category filters
    if (activeFilters.subCategories.length > 0) {
      filtered = filtered.filter(item => 
        activeFilters.subCategories.some(subCat => 
          item.subCategory.toLowerCase().includes(subCat.replace('-', ' '))
        )
      );
    }

    // Apply issues filter from Issues Overview panel
    if (activeFilter) {
      switch (activeFilter) {
        case 'high_tacos':
          filtered = filtered.filter(item => item.tacos.current > 40);
          break;
        case 'zero_sales':
          filtered = filtered.filter(item => item.unitsSold.current === 0);
          break;
        case 'low_roas':
          filtered = filtered.filter(item => item.roas.current < 2);
          break;
        case 'declining_sales':
          filtered = filtered.filter(item => item.unitsSold.trend < 0);
          break;
        case 'spend_without_sales':
          filtered = filtered.filter(item => item.adSpend.current > 0 && item.unitsSold.current === 0);
          break;
      }
    }

    return filtered;
  };

  // Debug the data structure
  console.log('Dashboard data:', data);
  console.log('Data metrics:', data?.metrics);
  console.log('Dashboard data received:', data);
  console.log('Issue panel badge:', data?.issue_panel_badge);
  console.log('TACOS panel badge:', data?.tacos_panel_badge);

  if (isLoading || !data) {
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
          "transition-all duration-300 ease-in-out pt-8 pb-8 px-8",
          sidebarCollapsed ? "md:ml-16" : "md:ml-64",
          "bg-gradient-to-br from-background via-background to-muted/20 min-h-[calc(100vh-3.5rem)]"
        )}>
          <div className="flex items-center justify-center h-[calc(100vh-8rem)]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2 text-muted-foreground">
                {isLoading ? 'Loading dashboard...' : 'No data available'}
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-14">{/* Add pt-14 to account for fixed header */}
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
        "transition-all duration-300 ease-in-out pt-8 pb-8 px-8",
        sidebarCollapsed ? "md:ml-16" : "md:ml-64",
        "bg-gradient-to-br from-background via-muted/10 to-muted/30 min-h-[calc(100vh-3.5rem)] relative"
      )}>
        {/* Background overlay for dimmer appearance in light mode */}
        <div className="absolute inset-0 bg-muted/5 pointer-events-none" />
        
        {/* Dashboard Content */}
        {activeTab === 'dashboard' && (
          <>
            {/* Filter Loading Indicator */}
            {isApplyingFilter && (
              <div className="fixed top-16 left-1/2 transform -translate-x-1/2 z-50 bg-primary text-primary-foreground px-4 py-2 rounded-md shadow-lg flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground"></div>
                <span className="text-sm font-medium">Applying filter...</span>
              </div>
            )}
            
            {/* Warning Message for No Live Data */}
            {!data.isLiveData && (
              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center">
                    <span className="text-yellow-800 text-xs font-bold">!</span>
                  </div>
                  <div>
                    <h3 className="text-yellow-800 font-semibold">Live Data Unavailable</h3>
                    <p className="text-yellow-700 text-sm">
                      The dashboard is currently displaying offline data. Live data will be shown when the connection is restored.
                    </p>
                    <p className="text-yellow-700 text-sm mt-2">
                      If this issue persists, please contact the support team for assistance.
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Search and Filters */}
            <div className="mb-8">
              <SearchAndFilters 
                onSearchChange={handleSearchChange}
                onFiltersChange={handleFiltersChange}
                onClearPanelFilters={() => { setActiveFilter(null); setAppliedFilter(null); const newSearchParams = new URLSearchParams(searchParams); newSearchParams.delete("issueFilter"); newSearchParams.delete("tacosFilter"); setSearchParams(newSearchParams); }}
                dashboardData={data}
                filterOptions={filterOptions}
                currentFilters={{
                  ...activeFilters,
                  ...pendingFilters,
                  // Merge pending filters with active filters to show current state
                  categories: pendingFilters.categories.length > 0 ? pendingFilters.categories : activeFilters.categories,
                  subCategories: pendingFilters.subCategories.length > 0 ? pendingFilters.subCategories : activeFilters.subCategories,
                  productTypes: pendingFilters.productTypes.length > 0 ? pendingFilters.productTypes : activeFilters.productTypes,
                  currency: pendingFilters.currency.length > 0 ? pendingFilters.currency : activeFilters.currency,
                  dateRange: pendingFilters.dateRange || activeFilters.dateRange,
                  search: pendingFilters.search || activeFilters.search,
                }}
              />
            </div>

            {/* Only show dashboard content if we have live data */}
            {data.isLiveData ? (
              <>
                {/* 1. Metrics Overview */}
                <div className="mb-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-1 h-8 bg-gradient-to-b from-profit-blue to-profit-purple rounded-full" />
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                      Metrics Overview
                    </h2>
                  </div>
                  {data.metrics && data.metrics.length > 0 ? (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                      {data.metrics.map((metric, index) => {
                        const variants: Array<'revenue' | 'units' | 'spend' | 'roas' | 'tacos' | 'profit'> = 
                          ['revenue', 'units', 'spend', 'roas', 'tacos', 'profit'];
                        
                        return (
                          <MetricCard 
                            key={metric.title} 
                            metric={metric} 
                            icon={metricIcons[index]}
                            variant={variants[index] || 'revenue'}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-gradient-to-br from-card to-card/80 rounded-xl border border-border/50">
                      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                        <BarChart3 className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-semibold text-muted-foreground mb-2">No Metrics Data Available</h3>
                      <p className="text-sm text-muted-foreground max-w-md mx-auto">
                        No metrics data found for the currently applied filters.
                      </p>
                    </div>
                  )}
                </div>

                {/* 2. Product Type Metrics */}
                <div className="mb-8">
                  <PerformanceTable 
                    data={data.productPerformance}
                    title="Product Type Metrics"
                  />
                </div>

                {/* 3. Ad Spend vs Units Sold vs Promotion Cost */}
                <div className="mb-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-1 h-8 bg-gradient-to-b from-profit-orange to-profit-red rounded-full" />
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                      Ad Spend vs Units Sold vs Promotion Cost
                    </h2>
                  </div>
                  <div className="bg-gradient-to-br from-card to-card/80 rounded-xl border border-border/20 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] overflow-hidden">
                    <AdSpendChart data={data.chartData} />
                  </div>
                </div>

                {/* 4. TACOS & ROAS Performance */}
                <div className="mb-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-1 h-8 bg-gradient-to-b from-profit-green to-profit-blue rounded-full" />
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                      TACOS & ROAS Performance
                    </h2>
                  </div>
                  <div className="bg-gradient-to-br from-card to-card/80 rounded-xl border border-border/20 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] overflow-hidden">
                    <TacosRoasChart data={data.chartData} />
                  </div>
                </div>

                {/* 5. Issues Overview & 6. TACOS Buckets */}
                <div className="grid gap-8 lg:grid-cols-2 mb-10">
                  <FilterableIssuesPanel 
                    issues={data.issues} 
                    onFilterChange={handleFilterChange}
                    selectedFilter={activeFilter}
                    issuePanelBadge={data.issue_panel_badge}
                  />
                  <FilterableTacosBucketsPanel 
                    buckets={data.tacosBuckets}
                    onFilterChange={handleFilterChange}
                    selectedFilter={activeFilter}
                    tacosPanelBadge={data.tacos_panel_badge}
                  />
                </div>

                {/* 7. SKU Level Performance */}
                <div className="mb-10">
                  <EnhancedPerformanceTable 
                    data={data.skuPerformance || []}
                    type="sku"
                    title="SKU Level Performance"
                    showDateFilter={true}
                    onSkuClick={handleSkuClick}
                    onClearSkuSearch={handleClearSkuSearch}
                    isSkuSearchActive={!!activeFilters.search}
                  />
                </div>

                {/* 8. By Category Performance */}
                <div className="mb-10">
                  <EnhancedPerformanceTable 
                    data={data.categoryPerformanceData || []}
                    type="category"
                    title="By Category Performance"
                    showDateFilter={true}
                  />
                </div>

                {/* 9. By Sub Category Performance */}
                <div className="mb-10">
                  <EnhancedPerformanceTable 
                    data={data.subCategoryPerformanceData || []}
                    type="subcategory"
                    title="By Sub Category Performance"
                    showDateFilter={true}
                  />
                </div>

                {/* 10. Class Performance */}
                <div className="mb-10">
                  <EnhancedPerformanceTable 
                    data={data.classPerformanceData || []}
                    type="class"
                    title="Class Performance"
                    showDateFilter={true}
                  />
                </div>

                {/* 11. By Sub Class Performance */}
                <div className="mb-10">
                  <EnhancedPerformanceTable 
                    data={data.subClassPerformanceData || []}
                    type="subclass"
                    title="By Sub Class Performance"
                    showDateFilter={true}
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
          </>
        )}

        {/* Other tabs content can be added here */}
        {activeTab === 'analytics' && (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4">Analytics</h2>
            <p className="text-muted-foreground">Analytics content coming soon</p>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4">Products</h2>
            <p className="text-muted-foreground">Products content coming soon</p>
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <FloatingActionButton
        onClick={handleOpenFiltersModal}
        className="right-4 bottom-32"
        hasActiveFilters={
          !!activeFilters.search ||
          !!activeFilters.dateRange ||
          activeFilters.categories.length > 0 ||
          activeFilters.subCategories.length > 0 ||
          activeFilters.productTypes.length > 0 ||
          activeFilters.currency.length > 0 ||
          !!activeFilter
        }
      />

      {/* Active Filters Modal */}
      <ActiveFiltersModal
        isOpen={showFiltersModal}
        onClose={handleCloseFiltersModal}
        filters={{
          sku: pendingFilters.search ? [pendingFilters.search] : undefined,
          dateRange: pendingFilters.dateRange ? {
            from: format(pendingFilters.dateRange.from, "yyyy-MM-dd"),
            to: pendingFilters.dateRange.to ? format(pendingFilters.dateRange.to, "yyyy-MM-dd") : format(pendingFilters.dateRange.from, "yyyy-MM-dd")
          } : undefined,
          categories: pendingFilters.categories.length > 0 ? pendingFilters.categories : undefined,
          subCategories: pendingFilters.subCategories.length > 0 ? pendingFilters.subCategories : undefined,
          productTypes: pendingFilters.productTypes.length > 0 ? pendingFilters.productTypes : undefined,
          currency: pendingFilters.currency.length > 0 ? pendingFilters.currency : undefined,
        issueFilter: activeFilter && !TACOS_FILTERS.includes(activeFilter) ? activeFilter : undefined,
        tacosFilter: activeFilter && TACOS_FILTERS.includes(activeFilter) ? activeFilter : undefined,
        }}
        onRemoveFilter={(filterType, value) => {
          handleRemoveFilter(filterType, value);
        }}
        onUpdateFilters={handleUpdateFilters}
        hasPendingChanges={
          JSON.stringify(pendingFilters) !== JSON.stringify(activeFilters) ||
          activeFilter !== appliedFilter
        }
      />
    </div>
  );
}