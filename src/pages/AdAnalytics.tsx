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
import { Download, RefreshCw, TrendingUp, TrendingDown, IndianRupee, Package, Target, Zap, AlertTriangle, BarChart3 } from "lucide-react";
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
  const [currency, setCurrency] = useState("INR");
  const [productType, setProductType] = useState("All Types");
  const [category, setCategory] = useState("All Categories");
  const [subCategory, setSubCategory] = useState("All Sub-Categories");
  const [classFilter, setClassFilter] = useState("All Classes");
  const [subClass, setSubClass] = useState("All Sub-Classes");
  const [sku, setSku] = useState("All SKUs");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [selectedSku, setSelectedSku] = useState("");
  const [adAnalyticsData, setAdAnalyticsData] = useState<AdAnalyticsData[]>([]);
  const [adAnalyticsMetrics, setAdAnalyticsMetrics] = useState<AdAnalyticsMetric[]>([]);
  const [campaignDetails, setCampaignDetails] = useState<CampaignDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const { toast } = useToast();

  const lastUpdated = format(new Date(), "M/d/yyyy h:mm:ss a");
  const itemsPerPage = 10;

  // Load ad analytics data
  const loadAdAnalyticsData = async () => {
    setLoading(true);
    try {
      const response = await dashboardApi.getAdAnalyticsData({
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm,
        currency_code: currency.toLowerCase(),
        filters: {
          productType: productType !== "All Types" ? productType : undefined,
          category: category !== "All Categories" ? category : undefined,
          subCategory: subCategory !== "All Sub-Categories" ? subCategory : undefined,
          class: classFilter !== "All Classes" ? classFilter : undefined,
          subClass: subClass !== "All Sub-Classes" ? subClass : undefined,
          sku: sku !== "All SKUs" ? sku : undefined,
        }
      });

      setAdAnalyticsData(response.data);
      setAdAnalyticsMetrics(response.metrics);
      setTotalItems(response.total);
      setTotalPages(response.totalPages);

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

  // Load campaign details
  const loadCampaignDetails = async (skuName: string) => {
    try {
      const response = await dashboardApi.getCampaignDetails(skuName);
      setCampaignDetails(response.campaigns);
    } catch (error) {
      console.error('Failed to load campaign details:', error);
      toast({
        title: "Error loading campaigns",
        description: "Failed to load campaign details",
        variant: "destructive",
      });
    }
  };

  // Load data on component mount and when filters change
  useEffect(() => {
    loadAdAnalyticsData();
  }, [currentPage, searchTerm, productType, category, subCategory, classFilter, subClass, sku]);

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
    const csvContent = [
      ["SKU Name", "Sales Velocity", "Revenue", "Ad Spend", "ACOS", "ROAS", "TACOS", "Conv Rate", "Impressions", "Campaigns"],
      ...adAnalyticsData.map(item => [
        item.sku,
        item.salesVelocity.replace(/\n/g, " | "),
        item.revenue.replace(/\n/g, " | "),
        item.adSpend.replace(/\n/g, " | "),
        item.acos.replace(/\n/g, " | "),
        item.roas.replace(/\n/g, " | "),
        item.tacos.replace(/\n/g, " | "),
        item.convRate.replace(/\n/g, " | "),
        item.impressions.replace(/\n/g, " | "),
        item.campaigns
      ])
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
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="w-24 h-11 bg-card/80 backdrop-blur-sm border-primary/20 hover:border-primary/40 transition-colors duration-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INR">INR</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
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
                      <SelectItem value="All Types">All Types</SelectItem>
                      <SelectItem value="Hero">Hero</SelectItem>
                      <SelectItem value="Potential">Potential</SelectItem>
                      <SelectItem value="Others">Others</SelectItem>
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
                      <SelectItem value="All Categories">All Categories</SelectItem>
                      <SelectItem value="Electronics">Electronics</SelectItem>
                      <SelectItem value="Clothing">Clothing</SelectItem>
                      <SelectItem value="Home & Garden">Home & Garden</SelectItem>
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
                      <SelectItem value="All Sub-Categories">All Sub-Categories</SelectItem>
                      <SelectItem value="Mobile Phones">Mobile Phones</SelectItem>
                      <SelectItem value="Laptops">Laptops</SelectItem>
                      <SelectItem value="Accessories">Accessories</SelectItem>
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
                      <SelectItem value="All Classes">All Classes</SelectItem>
                      <SelectItem value="Premium">Premium</SelectItem>
                      <SelectItem value="Standard">Standard</SelectItem>
                      <SelectItem value="Budget">Budget</SelectItem>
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
                      <SelectItem value="All Sub-Classes">All Sub-Classes</SelectItem>
                      <SelectItem value="High-End">High-End</SelectItem>
                      <SelectItem value="Mid-Range">Mid-Range</SelectItem>
                      <SelectItem value="Entry-Level">Entry-Level</SelectItem>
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
                      <SelectItem value="All SKUs">All SKUs</SelectItem>
                      <SelectItem value="48-25EG">48-25EG-...</SelectItem>
                      <SelectItem value="49-30XL">49-30XL-...</SelectItem>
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
              <div className="mb-8">
                <div className="relative max-w-md">
                  <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                    <Package className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <Input
                    placeholder="Search SKUs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 h-12 bg-background/60 backdrop-blur-sm border-border/60 hover:border-primary/40 focus:border-primary transition-all duration-200"
                  />
                </div>
              </div>

              {/* Enhanced Table */}
              <div className="rounded-xl border border-border/50 overflow-hidden bg-gradient-to-br from-background/80 to-background/40 backdrop-blur-sm">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gradient-to-r from-muted/80 via-muted/60 to-muted/80 border-b border-border/50 hover:bg-muted/90 transition-colors duration-200">
                      <TableHead className="whitespace-nowrap font-bold text-foreground/90 py-4">SKU Name</TableHead>
                      <TableHead className="whitespace-nowrap font-bold text-foreground/90">Sales Velocity</TableHead>
                      <TableHead className="whitespace-nowrap font-bold text-foreground/90">Revenue</TableHead>
                      <TableHead className="whitespace-nowrap font-bold text-foreground/90">Ad Spend</TableHead>
                      <TableHead className="whitespace-nowrap font-bold text-foreground/90">ACOS</TableHead>
                      <TableHead className="whitespace-nowrap font-bold text-foreground/90">ROAS</TableHead>
                      <TableHead className="whitespace-nowrap font-bold text-foreground/90">TACOS</TableHead>
                      <TableHead className="whitespace-nowrap font-bold text-foreground/90">Conv Rate</TableHead>
                      <TableHead className="whitespace-nowrap font-bold text-foreground/90">Impressions</TableHead>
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
                    ) : adAnalyticsData.length === 0 ? (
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
                      adAnalyticsData.map((item, index) => (
                        <TableRow key={index} className="hover:bg-gradient-to-r hover:from-muted/20 hover:via-muted/10 hover:to-muted/20 transition-all duration-200 border-b border-border/30">
                          <TableCell className="font-bold py-4">
                            <div className="flex items-center gap-2">
                              <span className="text-primary">{item.sku}</span>
                              <Badge variant="secondary" className="text-xs bg-secondary/20 text-secondary border-secondary/30">
                                Beauty
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="space-y-1 text-sm">
                              {item.salesVelocity.split('\n').map((line, i) => (
                                <div key={i} className={cn(
                                  i === 0 ? "font-semibold" : "text-muted-foreground text-xs",
                                  line.includes('+') ? "text-profit-green" : 
                                  line.includes('-') ? "text-profit-red" : ""
                                )}>
                                  {line}
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="space-y-1 text-sm">
                              {item.revenue.split('\n').map((line, i) => (
                                <div key={i} className={cn(
                                  i === 0 ? "font-semibold" : "text-muted-foreground text-xs"
                                )}>
                                  {line}
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="space-y-1 text-sm">
                              {item.adSpend.split('\n').map((line, i) => (
                                <div key={i} className={cn(
                                  i === 0 ? "font-semibold" : "text-muted-foreground text-xs",
                                  line.includes('+') ? "text-profit-red" : 
                                  line.includes('-') ? "text-profit-green" : ""
                                )}>
                                  {line}
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="space-y-1 text-sm">
                              {item.acos.split('\n').map((line, i) => (
                                <div key={i} className={cn(
                                  i === 0 ? "font-semibold" : "text-muted-foreground text-xs",
                                  line.includes('+') ? "text-profit-red" : 
                                  line.includes('-') ? "text-profit-green" : ""
                                )}>
                                  {line}
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="space-y-1 text-sm">
                              {item.roas.split('\n').map((line, i) => (
                                <div key={i} className={cn(
                                  i === 0 ? "font-semibold" : "text-muted-foreground text-xs",
                                  line.includes('+') ? "text-profit-green" : 
                                  line.includes('-') ? "text-profit-red" : ""
                                )}>
                                  {line}
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="space-y-1 text-sm">
                              {item.tacos.split('\n').map((line, i) => (
                                <div key={i} className={cn(
                                  i === 0 ? "font-semibold" : "text-muted-foreground text-xs",
                                  line.includes('+') ? "text-profit-red" : 
                                  line.includes('-') ? "text-profit-green" : ""
                                )}>
                                  {line}
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="space-y-1 text-sm">
                              {item.convRate.split('\n').map((line, i) => (
                                <div key={i} className={cn(
                                  i === 0 ? "font-semibold" : "text-muted-foreground text-xs",
                                  line.includes('+') ? "text-profit-green" : 
                                  line.includes('-') ? "text-profit-red" : ""
                                )}>
                                  {line}
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="space-y-1 text-sm">
                              {item.impressions.split('\n').map((line, i) => (
                                <div key={i} className={cn(
                                  i === 0 ? "font-semibold" : "text-muted-foreground text-xs",
                                  line.includes('+') ? "text-profit-green" : 
                                  line.includes('-') ? "text-profit-red" : ""
                                )}>
                                  {line}
                                </div>
                              ))}
                            </div>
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
                  <div className="flex items-center justify-between px-6 py-6 border-t border-border/50 bg-gradient-to-r from-background/60 via-background/80 to-background/60">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Package className="h-4 w-4" />
                      Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} results
                    </div>
                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="bg-background/60 hover:bg-primary/5 border-primary/20 hover:border-primary/40"
                      >
                        Previous
                      </Button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          const page = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                          return (
                            <Button
                              key={page}
                              variant={currentPage === page ? "default" : "outline"}
                              size="sm"
                              onClick={() => setCurrentPage(page)}
                              className={cn(
                                "w-10 h-10",
                                currentPage === page 
                                  ? "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-md" 
                                  : "bg-background/60 hover:bg-primary/5 border-primary/20 hover:border-primary/40"
                              )}
                            >
                              {page}
                            </Button>
                          );
                        })}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="bg-background/60 hover:bg-primary/5 border-primary/20 hover:border-primary/40"
                      >
                        Next
                      </Button>
                    </div>
                  </div>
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