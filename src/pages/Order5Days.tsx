import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MonthlyMetricCard } from "@/components/cards/MonthlyMetricCard";
import { OrderDetailsTable } from "@/components/tables/OrderDetailsTable";
import { PerformanceTable } from "@/components/tables/PerformanceTable";
import { PerformanceAnalyticsTable } from "@/components/tables/PerformanceAnalyticsTable";
import Pagination from "@/components/ui/pagination";
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { 
  RefreshCw, 
  Download, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  DollarSign,
  Package,
  ShoppingCart,
  Users,
  ChevronDown
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useSorting } from "@/hooks/useSorting";
import { SortableHeader } from "@/components/ui/sortable-header";
import { dashboardApi } from "@/lib/api";
import { exportToPDF, exportToCSV } from "@/lib/exportUtils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { WeeklyMetricCard, WeeklyPerformanceTable } from "@/components/cards/WeeklyMetricCard";

export function Order5Days() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('order-5days');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<any>({
    metrics: [],
    productPerformance: [],
    chartData: {},
    orderDetails: [],
    performanceTables: {},
    isLiveData: false
  });

  // Pagination state
  const [orderTablePage, setOrderTablePage] = useState(1);
  const [categoryTablePage, setCategoryTablePage] = useState(1);
  const [subCategoryTablePage, setSubCategoryTablePage] = useState(1);
  const [classTablePage, setClassTablePage] = useState(1);
  const [subClassTablePage, setSubClassTablePage] = useState(1);
  
  const itemsPerPage = 10;

  // Add sorting functionality
  const { sortedData: sortedOrderDetails, sortConfig, handleSort } = useSorting(
    (data.orderSummaryTable || []) as any[],
    'sku',
    'asc'
  );

  // Sorting for Performance Analysis tables
  const { sortedData: sortedCategoryPerformance, sortConfig: categorySortConfig, handleSort: handleCategorySort } = useSorting(
    (data.performanceTables?.categoryPerformance || []) as any[],
    'name',
    'asc'
  );

  const { sortedData: sortedSubCategoryPerformance, sortConfig: subCategorySortConfig, handleSort: handleSubCategorySort } = useSorting(
    (data.performanceTables?.subCategoryPerformance || []) as any[],
    'name',
    'asc'
  );

  const { sortedData: sortedClassPerformance, sortConfig: classSortConfig, handleSort: handleClassSort } = useSorting(
    (data.performanceTables?.classPerformance || []) as any[],
    'name',
    'asc'
  );

  const { sortedData: sortedSubClassPerformance, sortConfig: subClassSortConfig, handleSort: handleSubClassSort } = useSorting(
    (data.performanceTables?.subClassPerformance || []) as any[],
    'name',
    'asc'
  );

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const response = await dashboardApi.getOrder5DaysData();
      setData(response);
      
      if (!response.isLiveData) {
        toast.info("Using offline data - Live API unavailable");
      }
    } catch (error) {
      console.error("Failed to load Order 5 Days data:", error);
      toast.error("Failed to load data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const response = await dashboardApi.getOrder5DaysData();
      setData(response);
      
      toast.success("Order 5 Days data refreshed successfully!");
      
      if (!response.isLiveData) {
        toast.info("Using offline data - Live API unavailable");
      }
    } catch (error) {
      console.error("Failed to refresh data:", error);
      toast.error("Failed to refresh data. Please try again.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExport = (format: 'pdf' | 'csv') => {
    if (format === 'pdf') {
      exportToPDF('order-5days-dashboard', 'order-5days-report.pdf');
    } else {
      exportToCSV(data.orderDetails || [], 'order-5days-data.csv');
    }
  };

  // Pagination handlers
  const handleOrderTablePageChange = (page: number) => {
    setOrderTablePage(page);
  };

  const handleCategoryTablePageChange = (page: number) => {
    setCategoryTablePage(page);
  };

  const handleSubCategoryTablePageChange = (page: number) => {
    setSubCategoryTablePage(page);
  };

  const handleClassTablePageChange = (page: number) => {
    setClassTablePage(page);
  };

  const handleSubClassTablePageChange = (page: number) => {
    setSubClassTablePage(page);
  };

  if (isLoading) {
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
        <main className={cn(
          "transition-all duration-300 ease-in-out pt-8 pb-8 px-4 md:px-8 relative",
          sidebarCollapsed ? "md:ml-16" : "md:ml-64",
          "bg-gradient-to-br from-background via-background to-muted/30 min-h-[calc(100vh-3.5rem)]"
        )}>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2 text-muted-foreground">Loading Order 5 Days dashboard...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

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

      <main 
        id="order-5days-dashboard"
        className={cn(
          "transition-all duration-300 ease-in-out pt-4 md:pt-8 pb-8 px-4 md:px-8 relative",
          sidebarCollapsed ? "md:ml-16" : "md:ml-64",
          "bg-gradient-to-br from-background via-background to-muted/30 min-h-[calc(100vh-3.5rem)] overflow-hidden"
        )}
      >
        {/* Loading Overlay */}
        {isRefreshing && (
          <div 
            className={cn(
              "fixed top-14 bottom-0 right-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md",
              sidebarCollapsed ? "left-16" : "left-64"
            )}
          >
            <div className="bg-card rounded-xl p-6 md:p-8 shadow-2xl border border-border/50 flex flex-col items-center gap-4 min-w-[280px] md:min-w-[320px] animate-in fade-in-0 zoom-in-95 duration-300">
              <div className="relative">
                <div className="h-12 w-12 md:h-16 md:w-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                <div className="absolute inset-2 h-8 w-8 md:h-12 md:w-12 border-4 border-transparent border-r-secondary rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
              </div>
              <div className="text-center">
                <h3 className="text-lg md:text-xl font-bold text-foreground mb-2">Refreshing Data</h3>
                <p className="text-sm text-muted-foreground max-w-[250px]">Please wait while we update your order analytics data...</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="w-1 h-1 bg-primary rounded-full animate-pulse" />
                  Loading...
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 pointer-events-none" />
        <div className="absolute top-0 right-0 w-64 md:w-96 h-64 md:h-96 bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl opacity-30 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 md:w-64 h-48 md:h-64 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full blur-3xl opacity-30 pointer-events-none" />
        
        <div className="relative z-10">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 md:mb-8 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-1 h-6 md:h-8 bg-gradient-to-b from-primary to-secondary rounded-full" />
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary via-foreground to-primary/70 bg-clip-text text-transparent">
                  Order Analytics - 5 Days
                </h1>
              </div>
              <p className="text-muted-foreground flex items-center gap-2 text-sm md:text-base">
                <Calendar className="h-4 w-4" />
                The dashboard undergoes a refresh cycle every 15 Mins
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2" 
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
                {isRefreshing ? "Refreshing..." : "Refresh"}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Download className="h-4 w-4" />
                    Export
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleExport('pdf')}>
                    Export as PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('csv')}>
                    Export as CSV
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Key Metrics Overview - Weekly Data */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-center gap-3 mb-4 md:mb-6">
              <div className="w-1 h-6 bg-gradient-to-b from-primary to-secondary rounded-full" />
              <h2 className="text-lg md:text-xl font-semibold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">Key Metrics Overview - Weekly Data</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-6">
              {data.metrics ? Object.values(data.metrics).map((metric: any, index: number) => {
                const icons = [DollarSign, DollarSign, ShoppingCart, Package, Users];
                const variants: Array<"revenue" | "units" | "spend" | "roas" | "tacos" | "profit"> = 
                  ["revenue", "revenue", "units", "units", "profit"];
                
                return (
                  <WeeklyMetricCard 
                    key={metric.title}
                    metric={metric}
                    icon={icons[index] ? React.createElement(icons[index], { className: "h-4 w-4" }) : undefined}
                    variant={variants[index] || "revenue"}
                    />
                  );
                }) : []}
              </div>
            </div>

          {/* Product Type Metrics - Weekly Data */}
          <div className="mb-6 md:mb-8">
            <WeeklyPerformanceTable 
              data={data.productPerformance || []}
              title="Product Type Metrics - Weekly Data"
            />
          </div>
          {/* Performance Analytics */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-center gap-3 mb-4 md:mb-6">
              <div className="w-1 h-6 bg-gradient-to-b from-primary to-secondary rounded-full" />
              <h2 className="text-lg md:text-xl font-semibold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                Performance Analytics
              </h2>
            </div>
            
            {/* Daily Orders Chart - Full Width */}
            <div className="grid grid-cols-1 lg:grid-cols-1 gap-4 md:gap-6 mb-4 md:mb-6">
              <Card className="bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Daily Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={data.chartData?.dailyData || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                      <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis dataKey="orders" stroke="hsl(var(--muted-foreground))" 
                      tickFormatter={(value) => value.toLocaleString()}
                      label={{ value: "Orders", angle: -90, position: "insideLeft" }} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                        formatter={(value, name) => [
                          name === 'orders' ? `${value} orders` : 
                          name === 'unitsSold' ? `${value} units` : 
                          `${value.toLocaleString()}`,
                          name === 'orders' ? 'Orders' : 
                          name === 'unitsSold' ? 'Units Sold' : 
                          'Revenue'
                        ]}
                      />
                      <Bar dataKey="orders" fill="hsl(var(--profit-green))" radius={4} />
                      <Bar dataKey="revenue" fill="hsl(var(--profit-blue))" radius={4} />
                      <Bar dataKey="unitsSold" fill="hsl(var(--profit-purple))" radius={4} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Hourly Performance Chart - Full Width */}
            <div className="grid grid-cols-1 lg:grid-cols-1 gap-4 md:gap-6 mb-4 md:mb-6">
              <Card className="bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Hourly Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={data.chartData?.hourlyData || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                      <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                      <YAxis  dataKey="orders" stroke="hsl(var(--muted-foreground))" 
                      tickFormatter={(value) => value.toLocaleString()}
                      label={{ value: "Orders", angle: -90, position: "insideLeft" }}/>
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                        formatter={(value, name) => [
                          name === 'orders' ? `${value} orders` : 
                          name === 'unitsSold' ? `${value} units` : 
                          `${value.toLocaleString()}`,
                          name === 'orders' ? 'Orders' : 
                          name === 'unitsSold' ? 'Units Sold' : 
                          'Revenue'
                        ]}
                      />
                      <Bar dataKey="orders" fill="hsl(var(--profit-purple))" radius={2} />
                      <Bar dataKey="revenue" fill="hsl(var(--profit-blue))" radius={2} />
                      <Bar dataKey="unitsSold" fill="hsl(var(--profit-green))" radius={2} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Weekly Trend Chart - Full Width */}
            <div className="grid grid-cols-1 lg:grid-cols-1 gap-4 md:gap-6">
              <Card className="bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Weekly Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={data.chartData?.weeklyData || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                      <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis  dataKey="unitsSold" stroke="hsl(var(--muted-foreground))" 
                      tickFormatter={(value) => value.toLocaleString()}
                      label={{ value: "Units", angle: -90, position: "insideLeft" }}/>
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                        formatter={(value, name) => [
                          name === 'orders' ? `${value} orders` : 
                          name === 'unitsSold' ? `${value} units` : 
                          `${value.toLocaleString()}`,
                          name === 'orders' ? 'Orders' : 
                          name === 'unitsSold' ? 'Units Sold' : 
                          'Revenue'
                        ]}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="orders" 
                        stroke="hsl(var(--profit-red))" 
                        strokeWidth={3}
                        dot={{ fill: "hsl(var(--profit-red))", strokeWidth: 2, r: 4 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="hsl(var(--profit-green))" 
                        strokeWidth={3}
                        dot={{ fill: "hsl(var(--profit-green))", strokeWidth: 2, r: 4 }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="unitsSold" 
                        stroke="hsl(var(--profit-purple))" 
                        strokeWidth={3}
                        dot={{ fill: "hsl(var(--profit-purple))", strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Performance Tables */}
          <div className="mb-6 md:mb-8 space-y-6">
            {/* Order Summary Table with C/L/P Format */}
          <OrderDetailsTable
            data={sortedOrderDetails}
            title="SKU Level Performance"
            sortConfig={sortConfig}
            onSort={handleSort}
            currentPage={orderTablePage}
            itemsPerPage={itemsPerPage}
          />
          {sortedOrderDetails.length > itemsPerPage && (
            <Pagination
              total={sortedOrderDetails.length}
              current={orderTablePage}
              itemsPerPage={itemsPerPage}
              onPageChange={handleOrderTablePageChange}
            />
          )}
            <div className="flex items-center gap-3 mb-4 md:mb-6">
              <div className="w-1 h-6 bg-gradient-to-b from-primary to-secondary rounded-full" />
              <h2 className="text-lg md:text-xl font-semibold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                Performance Analysis
              </h2>
            </div>

            <div className="space-y-6">
              <PerformanceAnalyticsTable 
                data={sortedCategoryPerformance}
                title="Category Performance"
                type="category"
                currentPage={categoryTablePage}
                itemsPerPage={itemsPerPage}
                sortConfig={categorySortConfig}
                onSort={handleCategorySort}
              />
              {sortedCategoryPerformance.length > itemsPerPage && (
                <Pagination
                  total={sortedCategoryPerformance.length}
                  current={categoryTablePage}
                  itemsPerPage={itemsPerPage}
                  onPageChange={handleCategoryTablePageChange}
                />
              )}
              <PerformanceAnalyticsTable 
                data={sortedSubCategoryPerformance}
                title="Sub Category Performance"
                type="subcategory"
                currentPage={subCategoryTablePage}
                itemsPerPage={itemsPerPage}
                sortConfig={subCategorySortConfig}
                onSort={handleSubCategorySort}
              />
              {sortedSubCategoryPerformance.length > itemsPerPage && (
                <Pagination
                  total={sortedSubCategoryPerformance.length}
                  current={subCategoryTablePage}
                  itemsPerPage={itemsPerPage}
                  onPageChange={handleSubCategoryTablePageChange}
                />
              )}
              <PerformanceAnalyticsTable 
                data={sortedClassPerformance}
                title="Class Performance"
                type="class"
                currentPage={classTablePage}
                itemsPerPage={itemsPerPage}
                sortConfig={classSortConfig}
                onSort={handleClassSort}
              />
              {sortedClassPerformance.length > itemsPerPage && (
                <Pagination
                  total={sortedClassPerformance.length}
                  current={classTablePage}
                  itemsPerPage={itemsPerPage}
                  onPageChange={handleClassTablePageChange}
                />
              )}
              <PerformanceAnalyticsTable 
                data={sortedSubClassPerformance}
                title="Sub Class Performance"
                type="subclass"
                currentPage={subClassTablePage}
                itemsPerPage={itemsPerPage}
                sortConfig={subClassSortConfig}
                onSort={handleSubClassSort}
              />
              {sortedSubClassPerformance.length > itemsPerPage && (
                <Pagination
                  total={sortedSubClassPerformance.length}
                  current={subClassTablePage}
                  itemsPerPage={itemsPerPage}
                  onPageChange={handleSubClassTablePageChange}
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>

  );
}