import React, { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MonthlyMetricCard }  from "@/components/cards/MonthlyMetricCard";
import { OrderDetailsTable } from "@/components/tables/OrderDetailsTable";
import { PerformanceTable } from "@/components/tables/PerformanceTable";
import { PerformanceAnalyticsTable } from "@/components/tables/PerformanceAnalyticsTable";
import { 
  BarChart, 
  Bar, 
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
  DollarSign,
  Package,
  ShoppingCart,
  Users,
  Target,
  Calendar,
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

export function OrderSummary() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('order-summary');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<any>({
    metrics: [],
    productPerformance: [],
    chartData: {},
    orderSummaryData: [],
    performanceTables: {},
    isLiveData: false
  });

  // Add sorting functionality
  const { sortedData: sortedOrderData, sortConfig, handleSort } = useSorting(
    data.orderSummaryData || [],
    'sku',
    'asc'
  );

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const response = await dashboardApi.getOrderSummaryData();
      setData(response);
      
      if (!response.isLiveData) {
        toast.info("Using offline data - Live API unavailable");
      }
    } catch (error) {
      console.error("Failed to load Order Summary data:", error);
      toast.error("Failed to load data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const response = await dashboardApi.getOrderSummaryData();
      setData(response);
      
      toast.success("Order Summary data refreshed successfully!");
      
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
      exportToPDF('order-summary-dashboard', 'order-summary-report.pdf');
    } else {
      exportToCSV(data.orderSummaryData || [], 'order-summary-data.csv');
    }
  };

  if (isLoading) {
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
        <main className={cn(
          "transition-all duration-300 ease-in-out pt-8 pb-8 px-4 md:px-8 relative",
          sidebarCollapsed ? "md:ml-16" : "md:ml-64",
          "bg-gradient-to-br from-background via-background to-muted/30 min-h-[calc(100vh-3.5rem)]"
        )}>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2 text-muted-foreground">Loading Order Summary dashboard...</p>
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
        id="order-summary-dashboard"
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
                <p className="text-sm text-muted-foreground max-w-[250px]">Please wait while we update your order summary data...</p>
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
                  Order Summary Dashboard
                </h1>
              </div>
              <p className="text-muted-foreground flex items-center gap-2 text-sm md:text-base">
                <Calendar className="h-4 w-4" />
                Comprehensive order analysis by sales channels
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

          {/* Summary Metrics - Month-wise */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-center gap-3 mb-4 md:mb-6">
              <div className="w-1 h-6 bg-gradient-to-b from-primary to-secondary rounded-full" />
              <h2 className="text-lg md:text-xl font-semibold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                Summary Metrics
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-6">
              {[
                {
                  title: "Units Sold",
                  current: { value: "12,456", period: "Current Month" },
                  last: { value: "11,234", period: "Last Month" },
                  twoMonthsAgo: { value: "10,890", period: "2 Months Ago" },
                  threeMonthsAgo: { value: "9,876", period: "3 Months Ago" },
                  change: "+10.9%",
                  trend: "up" as const
                },
                {
                  title: "Revenue",
                  current: { value: "$425,680", period: "Current Month" },
                  last: { value: "$398,450", period: "Last Month" },
                  twoMonthsAgo: { value: "$376,230", period: "2 Months Ago" },
                  threeMonthsAgo: { value: "$345,890", period: "3 Months Ago" },
                  change: "+6.8%",
                  trend: "up" as const
                },
                {
                  title: "No of Orders",
                  current: { value: "3,892", period: "Current Month" },
                  last: { value: "3,654", period: "Last Month" },
                  twoMonthsAgo: { value: "3,421", period: "2 Months Ago" },
                  threeMonthsAgo: { value: "3,198", period: "3 Months Ago" },
                  change: "+6.5%",
                  trend: "up" as const
                },
                {
                  title: "Avg Unit Price",
                  current: { value: "$34.18", period: "Current Month" },
                  last: { value: "$35.47", period: "Last Month" },
                  twoMonthsAgo: { value: "$34.56", period: "2 Months Ago" },
                  threeMonthsAgo: { value: "$35.02", period: "3 Months Ago" },
                  change: "-3.6%",
                  trend: "down" as const
                },
                {
                  title: "Promotion Cost",
                  current: { value: "$18,450", period: "Current Month" },
                  last: { value: "$21,230", period: "Last Month" },
                  twoMonthsAgo: { value: "$19,890", period: "2 Months Ago" },
                  threeMonthsAgo: { value: "$22,180", period: "3 Months Ago" },
                  change: "-13.1%",
                  trend: "down" as const
                }
              ].map((metric, index) => {
                const icons = [Package, DollarSign, ShoppingCart, Target, Users];
                const variants: Array<'revenue' | 'units' | 'spend' | 'roas' | 'tacos' | 'profit'> = 
                  ['units', 'revenue', 'units', 'spend', 'profit'];
                
                return (
                  <MonthlyMetricCard 
                    key={metric.title}
                    metric={metric}
                    icon={icons[index] ? React.createElement(icons[index], { className: "h-4 w-4" }) : undefined}
                    variant={variants[index] || 'revenue'}
                  />
                );
              })}
            </div>
          </div>

          {/* Product Type Metrics */}
          <div className="mb-6 md:mb-8">
            <PerformanceTable 
              data={data.productPerformance || []}
              title="Product Type Metrics"
            />
          </div>

          {/* Performance Analytics - 2x2 Grid Layout */}
          <div className="mb-6 md:mb-8">
            <div className="flex items-center gap-3 mb-4 md:mb-6">
              <div className="w-1 h-6 bg-gradient-to-b from-primary to-secondary rounded-full" />
              <h2 className="text-lg md:text-xl font-semibold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                Performance Analytics
              </h2>
            </div>
            {/* First row - 2 charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-6">
              <Card className="bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Weekly Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={data.chartData?.weeklyData || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                      <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                      />
                      <Bar dataKey="value" fill="hsl(var(--profit-blue))" radius={4} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Hourly Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={data.chartData?.hourlyData || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                      <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                      />
                      <Bar dataKey="value" fill="hsl(var(--profit-green))" radius={4} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
            
            {/* Second row - 2 charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
              <Card className="bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Unit Price Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={data.chartData?.unitPriceData || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                      <XAxis dataKey="category" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                      />
                      <Bar dataKey="avgPrice" fill="hsl(var(--profit-purple))" radius={4} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-base font-semibold">Monthly Performance Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={data.chartData?.monthlyTrendData || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                      <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                      />
                      <Bar dataKey="value" fill="hsl(var(--profit-orange))" radius={4} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Performance Tables */}
          <div className="mb-6 md:mb-8 space-y-6">
            <div className="flex items-center gap-3 mb-4 md:mb-6">
              <div className="w-1 h-6 bg-gradient-to-b from-primary to-secondary rounded-full" />
              <h2 className="text-lg md:text-xl font-semibold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                Performance Analysis
              </h2>
            </div>

            <div className="space-y-6">
              <PerformanceAnalyticsTable 
                data={data.performanceTables?.categoryPerformance || []}
                title="Category Performance"
                type="category"
              />
              <PerformanceAnalyticsTable 
                data={data.performanceTables?.subCategoryPerformance || []}
                title="Sub Category Performance"
                type="subcategory"
              />
              <PerformanceAnalyticsTable 
                data={data.performanceTables?.classPerformance || []}
                title="Class Performance"
                type="class"
              />
              <PerformanceAnalyticsTable 
                data={data.performanceTables?.subClassPerformance || []}
                title="Sub Class Performance"
                type="subclass"
              />
            </div>
          </div>

          {/* Order Details Table with C/L/P Format */}
          <OrderDetailsTable
            data={[
              {
                sku: "SKU-101-ELEC",
                unitsSold: { current: 456, last: 398, projected: 502 },
                grossSale: { current: 15640, last: 13654, projected: 17218 },
                revenue: { current: 12512, last: 10923, projected: 13774 },
                orders: 76,
                avgUnitPrice: 34.30,
                roas: 3.9,
                tacos: 19.8,
                acos: 25.6
              },
              {
                sku: "SKU-102-HOME",
                unitsSold: { current: 234, last: 267, projected: 245 },
                grossSale: { current: 7020, last: 8010, projected: 7350 },
                revenue: { current: 5616, last: 6408, projected: 5880 },
                orders: 41,
                avgUnitPrice: 30.00,
                roas: 4.5,
                tacos: 16.2,
                acos: 22.2
              },
              {
                sku: "SKU-103-SPORT",
                unitsSold: { current: 189, last: 156, projected: 198 },
                grossSale: { current: 9450, last: 7800, projected: 9900 },
                revenue: { current: 7560, last: 6240, projected: 7920 },
                orders: 34,
                avgUnitPrice: 50.00,
                roas: 5.8,
                tacos: 12.4,
                acos: 17.2
              },
              {
                sku: "SKU-104-FASH",
                unitsSold: { current: 678, last: 654, projected: 721 },
                grossSale: { current: 16950, last: 16350, projected: 18025 },
                revenue: { current: 13560, last: 13080, projected: 14420 },
                orders: 94,
                avgUnitPrice: 25.00,
                roas: 2.8,
                tacos: 31.5,
                acos: 35.7
              },
              {
                sku: "SKU-105-BOOK",
                unitsSold: { current: 321, last: 298, projected: 342 },
                grossSale: { current: 4815, last: 4470, projected: 5130 },
                revenue: { current: 3852, last: 3576, projected: 4104 },
                orders: 87,
                avgUnitPrice: 15.00,
                roas: 7.2,
                tacos: 6.8,
                acos: 13.9
              },
              {
                sku: "SKU-106-TOYS",
                unitsSold: { current: 445, last: 421, projected: 478 },
                grossSale: { current: 17800, last: 16840, projected: 19120 },
                revenue: { current: 14240, last: 13472, projected: 15296 },
                orders: 72,
                avgUnitPrice: 40.00,
                roas: 4.1,
                tacos: 18.9,
                acos: 24.4
              }
            ]}
            title="Order Details"
            sortConfig={sortConfig}
            onSort={handleSort}
          />
        </div>
      </main>
    </div>
  );
}