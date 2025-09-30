import React, { useState, useEffect } from 'react';
import { AlertCircle, Download, RefreshCw, Calendar, X, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { dashboardApi } from '@/lib/api';
import { RankingDataItem, FilterOptions, DateInfo, Metadata, SortConfig, RankingFilters } from '@/types/ranking';
import { MultiSelectFilter } from '@/components/ranking/MultiSelectFilter';
import { RankingTable } from '@/components/ranking/RankingTable';
import { Pagination } from '@/components/ranking/Pagination';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const ProductRanking: React.FC = () => {
  const { toast } = useToast();
  
  // Layout state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('product-ranking');
  
  // State management
  const [rankingData, setRankingData] = useState<RankingDataItem[]>([]);
  const [filters, setFilters] = useState<FilterOptions>({ main_categories: [], sub_categories: [] });
  const [dateInfo, setDateInfo] = useState<DateInfo | null>(null);
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [dateRange, setDateRange] = useState<'weekly' | 'today' | 'daily'>('weekly');
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);
  const [selectedMainCategories, setSelectedMainCategories] = useState<string[]>([]);
  const [selectedSubCategories, setSelectedSubCategories] = useState<string[]>([]);
  const [tempMainCategories, setTempMainCategories] = useState<string[]>([]);
  const [tempSubCategories, setTempSubCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: 'sku',
    direction: 'default'
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Load ranking data
  const loadRankingData = async (mainCategories?: string[], subCategories?: string[]) => {
    setLoading(true);
    
    try {
      const params: any = {
        date_range: dateRange
      };

      // Add date_filter for daily mode
      if (dateRange === 'daily' && dateFilter) {
        params.date_filter = format(dateFilter, 'yyyy-MM-dd');
      }

      // Add category filters
      const finalMainCategories = mainCategories !== undefined 
        ? (mainCategories.length > 0 ? mainCategories : undefined)
        : (selectedMainCategories.length > 0 ? selectedMainCategories : undefined);
      
      const finalSubCategories = subCategories !== undefined 
        ? (subCategories.length > 0 ? subCategories : undefined)
        : (selectedSubCategories.length > 0 ? selectedSubCategories : undefined);

      if (finalMainCategories) {
        params.main_category = finalMainCategories.join(',');
      }
      if (finalSubCategories) {
        params.sub_category = finalSubCategories.join(',');
      }

      const response = await dashboardApi.getRankingData(params);
      
      if (response.success) {
        const rankingData = response.data.ranking_data || [];
        
        setRankingData(rankingData);
        setFilters(response.data.filters || { main_categories: [], sub_categories: [] });
        setDateInfo(response.data.date_info || null);
        setMetadata(response.data.metadata || null);
        
        // Reset pagination to first page when new data is loaded
        setCurrentPage(1);
        
        toast({
          title: "Data loaded successfully",
          description: `Found ${rankingData.length} products`,
        });
      } else {
        throw new Error(response.message || 'Failed to load ranking data');
      }
    } catch (error) {
      console.error('Error loading ranking data:', error);
      toast({
        title: "Error loading data",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Load data when dependencies change
  useEffect(() => {
    // Don't make API call for daily mode without date selection
    if (dateRange === 'daily' && !dateFilter) {
      return;
    }
    loadRankingData();
  }, [dateRange, dateFilter]);

  // Handle sort
  const handleSort = (key: string) => {
    setSortConfig(prev => {
      // If clicking on a different column, start with ascending
      if (prev.key !== key) {
        return { key, direction: 'asc' };
      }
      
      // If clicking on the same column, cycle through: default → asc → desc → default
      switch (prev.direction) {
        case 'default':
          return { key, direction: 'asc' };
        case 'asc':
          return { key, direction: 'desc' };
        case 'desc':
          return { key, direction: 'default' };
        default:
          return { key, direction: 'asc' };
      }
    });
  };

  // Handle date range change
  const handleDateRangeChange = (value: 'weekly' | 'today' | 'daily') => {
    setDateRange(value);
    // Clear date filter when switching away from daily mode
    if (value !== 'daily') {
      setDateFilter(undefined);
    }
  };

  const handleClearAllFilters = () => {
    setSelectedMainCategories([]);
    setSelectedSubCategories([]);
    setTempMainCategories([]);
    setTempSubCategories([]);
    setDateFilter(undefined);
    setDateRange('weekly');
    setSearchTerm('');
    
    // Trigger API call after clearing all filters
    loadRankingData([], []);
  };

  // Handle filter apply
  const handleApplyMainCategories = () => {
    setSelectedMainCategories(tempMainCategories);
    // Trigger API call after applying filters with the new categories
    loadRankingData(tempMainCategories, selectedSubCategories);
  };

  const handleApplySubCategories = () => {
    setSelectedSubCategories(tempSubCategories);
    // Trigger API call after applying filters with the new categories
    loadRankingData(selectedMainCategories, tempSubCategories);
  };

  // Handle pagination
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Reset page when search term changes
  const handleSearchChange = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  // Handle filter clear
  const handleClearMainCategories = () => {
    setTempMainCategories([]);
  };

  const handleClearSubCategories = () => {
    setTempSubCategories([]);
  };

  // Handle export
  const handleExportCSV = () => {
    if (rankingData.length === 0) {
      toast({
        title: "No data to export",
        description: "Please load data before exporting",
        variant: "destructive",
      });
      return;
    }

    const headers = [
      'SKU',
      'ASIN',
      'Sub Category',
      'Sub Category Trend',
      ...(dateInfo?.columns.map(col => `Sub Category Rank - ${col.label}`) || []),
      'Main Category',
      'Main Category Trend',
      ...(dateInfo?.columns.map(col => `Main Category Rank - ${col.label}`) || [])
    ];

    const csvContent = [
      headers.join(','),
      ...rankingData.map(item => {
        const mainRankCols = dateRange === 'weekly' 
          ? ['main_category_rank_current_week', 'main_category_rank_last_week', 'main_category_rank_2_weeks_ago', 'main_category_rank_3_weeks_ago']
          : dateRange === 'today'
          ? ['main_category_rank_today', 'main_category_rank_yesterday', 'main_category_rank_2_days_ago', 'main_category_rank_3_days_ago', 'main_category_rank_4_days_ago', 'main_category_rank_5_days_ago', 'main_category_rank_6_days_ago']
          : ['main_category_rank_selected_date', 'main_category_rank_1_day_ago', 'main_category_rank_2_days_ago', 'main_category_rank_3_days_ago', 'main_category_rank_4_days_ago', 'main_category_rank_5_days_ago', 'main_category_rank_6_days_ago'];
        
        const subRankCols = dateRange === 'weekly'
          ? ['sub_category_rank_current_week', 'sub_category_rank_last_week', 'sub_category_rank_2_weeks_ago', 'sub_category_rank_3_weeks_ago']
          : dateRange === 'today'
          ? ['sub_category_rank_today', 'sub_category_rank_yesterday', 'sub_category_rank_2_days_ago', 'sub_category_rank_3_days_ago', 'sub_category_rank_4_days_ago', 'sub_category_rank_5_days_ago', 'sub_category_rank_6_days_ago']
          : ['sub_category_rank_selected_date', 'sub_category_rank_1_day_ago', 'sub_category_rank_2_days_ago', 'sub_category_rank_3_days_ago', 'sub_category_rank_4_days_ago', 'sub_category_rank_5_days_ago', 'sub_category_rank_6_days_ago'];

        const mainRankValues = mainRankCols.map(col => item[col as keyof RankingDataItem] || '-');
        const subRankValues = subRankCols.map(col => item[col as keyof RankingDataItem] || '-');

        const mainTrend = item.main_cat_trend_arrow && item.main_cat_trend_value 
          ? `${item.main_cat_trend_arrow === 'up' ? '+' : item.main_cat_trend_arrow === 'down' ? '-' : item.main_cat_trend_arrow} ${item.main_cat_trend_value}`
          : '-';
        const subTrend = item.sub_cat_trend_arrow && item.sub_cat_trend_value 
          ? `${item.sub_cat_trend_arrow === 'up' ? '+' : item.sub_cat_trend_arrow === 'down' ? '-' : item.sub_cat_trend_arrow} ${item.sub_cat_trend_value}`
          : '-';

        return [
          item.sku,
          item.asin,
          item.sub_category,
          subTrend,
          ...subRankValues,
          item.main_category,
          mainTrend,
          ...mainRankValues
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `product-ranking-${dateRange}-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: "CSV file has been downloaded",
    });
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
      
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black/50 md:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className={cn(
        "transition-all duration-300 ease-in-out",
        sidebarCollapsed ? "md:ml-16" : "md:ml-64",
        "min-h-[calc(100vh-3.5rem)]"
      )}>
        <div className="p-4 sm:p-6">
          <div className="space-y-6">
            {/* Header */}
            <div className="glass-panel rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-semibold">Amazon Product Ranking</h1>
                  <p className="text-gray-600 mt-1">
                    View and analyze product ranking data with weekly and daily trends
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => loadRankingData()}
                    disabled={loading}
                    className="gap-2"
                  >
                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleClearAllFilters}
                    className="gap-2"
                  >
                    <X className="h-4 w-4" />
                    Clear Filter
                  </Button>
                  <Button
                    onClick={handleExportCSV}
                    disabled={loading || rankingData.length === 0}
                    className="gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Export CSV
                  </Button>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-4 mb-4">
                <div className="min-w-[200px] max-w-[300px]">
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Date Range</label>
                  <Select value={dateRange} onValueChange={handleDateRangeChange}>
                    <SelectTrigger className="hover:bg-accent hover:text-accent-foreground w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weekly" className="hover:bg-accent hover:text-accent-foreground">Weekly</SelectItem>
                      <SelectItem value="today" className="hover:bg-accent hover:text-accent-foreground">Today</SelectItem>
                      <SelectItem value="daily" className="hover:bg-accent hover:text-accent-foreground">Daily <span className="opacity-60">(select date)</span></SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="min-w-[200px] max-w-[300px]">
                  <MultiSelectFilter
                    label="Main Category"
                    options={filters.main_categories}
                    selectedValues={tempMainCategories}
                    onSelectionChange={setTempMainCategories}
                    onApply={handleApplyMainCategories}
                    onClear={handleClearMainCategories}
                  />
                </div>
                
                <div className="min-w-[200px] max-w-[300px]">
                  <MultiSelectFilter
                    label="Sub Category"
                    options={filters.sub_categories}
                    selectedValues={tempSubCategories}
                    onSelectionChange={setTempSubCategories}
                    onApply={handleApplySubCategories}
                    onClear={handleClearSubCategories}
                  />
                </div>
        
                {dateRange === 'daily' && (
                  <div className="min-w-[200px] max-w-[300px]">
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Select Date</label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-start text-left font-normal"
                        >
                          <Calendar className="mr-2 h-4 w-4" />
                          {dateFilter ? format(dateFilter, 'PPP') : 'Pick a date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <div style={{ '--accent': 'transparent' } as React.CSSProperties}>
                          <CalendarComponent
                            mode="single"
                            selected={dateFilter}
                            onSelect={setDateFilter}
                            initialFocus
                            className="rounded-md border"
                            classNames={{
                              day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground rounded-md w-8 h-8 flex items-center justify-center",
                              day_today: "bg-primary/10 text-primary font-semibold rounded-md w-8 h-8 flex items-center justify-center",
                              day: "hover:bg-muted hover:text-foreground text-foreground rounded-md w-8 h-8 flex items-center justify-center hover:rounded-md",
                            }}
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                    {!dateFilter && (
                      <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
                        <div className="flex items-center gap-2">
                          <Info className="h-4 w-4 text-blue-600" />
                          <span className="text-sm text-blue-700">
                            Please select a date to view daily ranking data
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Ranking Table */}
            <div className="glass-panel rounded-2xl p-6">
              <RankingTable
                data={rankingData}
                dateColumns={dateInfo?.columns || []}
                dateRange={dateRange}
                loading={loading}
                searchTerm={searchTerm}
                onSearchChange={handleSearchChange}
                sortConfig={sortConfig}
                onSort={handleSort}
                currentPage={currentPage}
                itemsPerPage={itemsPerPage}
              />
              
              {/* Pagination */}
              {rankingData.length > 0 && (
                <div className="mt-6">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={Math.ceil(rankingData.length / itemsPerPage)}
                    totalItems={rankingData.length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={handlePageChange}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProductRanking;
