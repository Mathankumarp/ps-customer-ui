import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Download, RefreshCw, TrendingUp, TrendingDown, IndianRupee, Target, Zap, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { dashboardApi } from "@/lib/api";
import { SalesTargetData, SalesTargetMetric } from "@/types/salesTarget";

interface SalesTargetMetricWithIcon extends SalesTargetMetric {
  icon: React.ReactNode;
}

export function SalesTarget() {
  const colorMap: Record<string, string> = {
    green: "bg-profit-green/20 text-profit-green border-profit-green/30",
    red: "bg-profit-red/20 text-profit-red border-profit-red/30",
    blue: "bg-profit-blue/20 text-profit-blue border-profit-blue/30",
    orange: "bg-profit-orange/20 text-profit-orange border-profit-orange/30",
    purple: "bg-profit-purple/20 text-profit-purple border-profit-purple/30",
  };

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('sales-target');
  const [availableCurrencies, setAvailableCurrencies] = useState<string[]>([]);
  const [currency, setCurrency] = useState("");
  const [currencySelected, setCurrencySelected] = useState(false);
  const [salesTargetData, setSalesTargetData] = useState<SalesTargetData[]>([]);
  const [salesTargetMetricsState, setSalesTargetMetricsState] = useState<SalesTargetMetric[]>([]);
  const [loading, setLoading] = useState(false);
  
  const { toast } = useToast();
  const lastUpdated = format(new Date(), "M/d/yyyy h:mm:ss a");

  // Load dashboard currencies on component mount
  const loadDashboardCurrencies = async () => {
    try {
      const response = await dashboardApi.getDashboardCurrency();
      
      if (response.currencies && response.currencies.length > 0) {
        setAvailableCurrencies(response.currencies);
        if (response.defaultCurrency) {
          setCurrency(response.defaultCurrency);
          setCurrencySelected(true);
          // Load data immediately when default currency is set
          setTimeout(() => {
            loadSalesTargetDataWithCurrency(response.defaultCurrency);
          }, 0);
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

  // Load sales target data with specific currency
  const loadSalesTargetDataWithCurrency = async (currencyCode: string) => {
    setLoading(true);
    try {
      const response = await dashboardApi.getSalesTargetData({
        page: 1,
        limit: 1000,
        currency: currencyCode.toLowerCase(), 
      });
      
      // Check if the response was successful
      if (!response.success) {
        toast({
          title: "Error loading data",
          description: response.message || "Failed to load sales target data",
          variant: "destructive",
        });
        return;
      }
      
      // Handle nested response structure: response.data.data
      const responseData = response.data?.data || response.data || [];
      const responseMetrics = response.data?.metrics || response.metrics || [];
      
      // Map backend field names to frontend expected names
      const mappedData = responseData.map((item: any) => ({
        id: item.id,
        timePeriod: item.target_period ? new Date(item.target_period).toLocaleDateString('en-US', { 
          month: 'short', 
          year: 'numeric' 
        }) : 'N/A',
        targetSalesUnits: item.target_sale_units || 0,
        revenue: parseFloat(item.target_revenue?.replace(/,/g, '') || '0'),
        acos: parseFloat(item.target_acos || '0'),
        roas: parseFloat(item.target_roas || '0'),
        tacos: parseFloat(item.target_tacos || '0'),
        promotionBudget: parseFloat(item.promotion_budget?.replace(/,/g, '') || '0'),
        adBudget: parseFloat(item.ad_budget?.replace(/,/g, '') || '0'),
        notes: item.notes || '',
        currency: item.currency || currencyCode,
        orgCode: item.org_code 
      }));
      
      setSalesTargetData(mappedData);
      setSalesTargetMetricsState(responseMetrics);
      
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
        description: response.message || "Sales Target data has been updated",
      });
    } catch (error) {
      console.error('Failed to load sales target data:', error);
      toast({
        title: "Error loading data",
        description: "Failed to load sales target data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Load sales target data
  const loadSalesTargetData = async () => {
    if (currency) {
      loadSalesTargetDataWithCurrency(currency);
    }
  };

  // Load currencies on component mount
  useEffect(() => {
    loadDashboardCurrencies();
  }, []);

  // Handle currency change
  const handleCurrencyChange = (newCurrency: string) => {
    setCurrency(newCurrency);
    setCurrencySelected(true);
    // Directly call API with new currency
    setTimeout(() => {
      loadSalesTargetDataWithCurrency(newCurrency);
    }, 0);
  };

  // Handle export functionality
  const handleExport = () => {
    if (salesTargetData.length === 0) {
      toast({
        title: "No data to export",
        description: "Please select a currency and load data first",
        variant: "destructive",
      });
      return;
    }

    const csvContent = [
      [
        "Time Period",
        "Target Sales Units", 
        "Revenue",
        "ACOS (%)",
        "ROAS",
        "TACOS (%)",
        "Promotion Budget",
        "Ad Budget",
        "Notes",
        "Currency",
        "Organization Code"
      ],
      ...salesTargetData.map(item => [
        item.timePeriod,
        item.targetSalesUnits,
        item.revenue,
        item.acos,
        item.roas,
        item.tacos,
        item.promotionBudget,
        item.adBudget,
        item.notes,
        item.currency,
        item.orgCode
      ])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sales-target-${currency}-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: `Sales target data exported for ${currency}`,
    });
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Format percentage
  const formatPercentage = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  // Create metrics with icons for display
  const metricsWithIcons: SalesTargetMetricWithIcon[] = salesTargetMetricsState.map((metric, index) => {
    const icons = [
      <Target className="h-5 w-5" />,
      <IndianRupee className="h-5 w-5" />,
      <TrendingUp className="h-5 w-5" />,
      <Zap className="h-5 w-5" />
    ];
    
    return {
      ...metric,
      icon: icons[index % icons.length]
    };
  });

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
        "transition-all duration-300 ease-in-out",
        sidebarCollapsed ? "md:ml-16" : "md:ml-64",
        "p-4 md:p-6 bg-gradient-to-br from-background via-background to-muted/30 min-h-[calc(100vh-3.5rem)]"
      )}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-gradient-to-b from-profit-blue to-profit-purple rounded-full" />
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Sales Target Dashboard
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Last updated: {lastUpdated}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Select value={currency} onValueChange={handleCurrencyChange} disabled={availableCurrencies.length === 0}>
              <SelectTrigger className="w-20">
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
              onClick={loadSalesTargetData}
              disabled={loading || !currencySelected}
              className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all duration-200"
            >
              <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
              Refresh
            </Button>
            
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        

        {/* Sales Target Table */}
        <Card className="bg-gradient-to-br from-card to-card/80 border border-border/20 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Recent Sales Targets
              <Badge variant="outline" className="ml-2 text-xs">
                {salesTargetData.length > 0 
                  ? `${salesTargetData.length} targets for ${salesTargetData[0]?.orgCode || 'N/A'} (${currency})`
                  : `Select currency to view targets`
                }
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time Period</TableHead>
                    <TableHead className="text-right">Target Sales Units</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">ACOS</TableHead>
                    <TableHead className="text-right">ROAS</TableHead>
                    <TableHead className="text-right">TACOS</TableHead>
                    <TableHead className="text-right">Promotion Budget</TableHead>
                    <TableHead className="text-right">Ad Budget</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead>Currency</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <div className="p-3 rounded-full bg-primary/10">
                            <RefreshCw className="h-6 w-6 animate-spin text-primary" />
                          </div>
                          <span className="text-sm text-muted-foreground font-medium">
                            Loading sales target data...
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : salesTargetData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <div className="p-3 rounded-full bg-muted/20">
                            <Target className="h-6 w-6 text-muted-foreground" />
                          </div>
                          <span className="text-sm text-muted-foreground font-medium">
                            {currencySelected 
                              ? `No sales target data available for ${currency}` 
                              : 'Please select a currency to view sales target data'
                            }
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    salesTargetData.map((item) => (
                      <TableRow key={item.id} className="hover:bg-muted/50 transition-colors">
                        <TableCell className="font-medium">{item.timePeriod}</TableCell>
                        <TableCell className="text-right">{item.targetSalesUnits}</TableCell>
                        <TableCell className="text-right">
                          {item.revenue > 0 ? formatCurrency(item.revenue) : '0'}
                        </TableCell>
                        <TableCell className="text-right">
                          {item.acos > 0 ? formatPercentage(item.acos) : '0%'}
                        </TableCell>
                        <TableCell className="text-right">{item.roas}</TableCell>
                        <TableCell className="text-right">
                          {item.tacos > 0 ? formatPercentage(item.tacos) : '0%'}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(item.promotionBudget)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(item.adBudget)}
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {item.notes}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{item.currency}</Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}