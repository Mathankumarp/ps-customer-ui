import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { RecommendationFilters } from "@/components/recommendations/RecommendationFilters";
import { RecommendationMetrics } from "@/components/recommendations/RecommendationMetrics";
import { PricingTable } from "@/components/recommendations/PricingTable";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { pricingRecommendationsApi } from "@/lib/recommendationsApi";
import { PricingRecommendationData, RecommendationFilters as FilterTypes } from "@/types/recommendations";

export function PricingRecommendations() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('pricing-recommendations');
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<PricingRecommendationData | null>(null);
  const [filters, setFilters] = useState<FilterTypes>({
    category: [],
    priority: [],
    sku: []
  });
  
  // Add pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  const { toast } = useToast();

  useEffect(() => {
    loadPricingData();
  }, []);

  const loadPricingData = async (appliedFilters?: FilterTypes) => {
    setIsLoading(true);
    try {
      const result = await pricingRecommendationsApi.getPricingRecommendations(appliedFilters || filters);
      setData(result);
      
      if (!result.isLiveData) {
        console.warn('Pricing recommendations did not loaded with data - Live API unavailable');
      }
    } catch (error) {
      console.error('Failed to load pricing recommendations:', error);
      toast({
        title: "Error",
        description: "Failed to load pricing recommendations. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleFiltersChange = async (newFilters: FilterTypes) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page
    await loadPricingData(newFilters);
  };

  const handleMarkAsImplemented = async (itemId: string) => {
    try {
      // Find the current item to get its current status
      const currentItem = data?.recommendations.find(item => item.id === itemId);
      if (!currentItem) {
        console.error('Item not found:', itemId);
        return;
      }

      console.log('Toggling pricing recommendation status:', itemId, 'from', currentItem.isImplemented, 'to', !currentItem.isImplemented);
      
      // Call the API with current status
      await pricingRecommendationsApi.markAsImplemented(itemId, currentItem.isImplemented);
      
      // Update local state
      if (data) {
        const updatedItems = data.recommendations.map(item => 
          item.id === itemId ? { ...item, isImplemented: !item.isImplemented } : item
        );
        setData({ ...data, recommendations: updatedItems });
      }
      
      toast({
        title: "Status Updated",
        description: "Pricing recommendation status has been updated successfully.",
      });
    } catch (error) {
      console.error('Failed to update pricing recommendation status:', error);
      toast({
        title: "Error",
        description: "Failed to update status. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleExport = () => {
    if (!data?.recommendations || data.recommendations.length === 0) {
      toast({
        title: "No Data",
        description: "No pricing recommendations to export.",
        variant: "destructive"
      });
      return;
    }

    // Create CSV content
    const headers = ['SKU', 'ASIN', 'Recommendation', 'Priority', 'Last 30 Days Units', 'Last 30 Days Revenue', 'Last 7 Days Units', 'Last 7 Days Revenue','Last 1 Day Units', 'Last 1 Day Revenue', 'Ranking', 'Available', 'Days of Supply', 'Inbound Quantity', 'Inbound Working', 'Inbound Shipped', 'Inbound Received', 'Status'];
    
    const csvContent = [
      headers.join(','),
      ...data.recommendations.map(item => [
        item.sku,
        item.asin,
        `"${item.recommendation}"`,
        item.priority.urgencyLevel,
        item.unitsRevenue.last30Days.units,
        item.unitsRevenue.last30Days.revenue,
        item.unitsRevenue.last7Days.units,
        item.unitsRevenue.last7Days.revenue,
        item.unitsRevenue.last1Day.units,
        item.unitsRevenue.last1Day.revenue,
        item.ranking,
        item.inventoryStatus.available,
        item.inventoryStatus.daysOfSupply,
        item.inbound.inboundQuantity,
        item.inbound.inboundWorking,
        item.inbound.inboundShipped,
        item.inbound.inboundReceived,
        item.isImplemented ? 'Implemented' : 'Not Implemented'
      ].join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `pricing-recommendations-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export Successful",
      description: "Pricing recommendations have been exported successfully.",
    });
  };

  const handleRefresh = async () => {
    await loadPricingData();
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
        <div className="p-4 sm:p-6 space-y-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/recommendations')}
                  className="shrink-0"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
                <div className="min-w-0">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Pricing Recommendations</h1>
                  <p className="text-muted-foreground text-sm sm:text-base">
                    Dynamic pricing insights and competitor analysis
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleExport}
                  disabled={!data?.recommendations || data.recommendations.length === 0}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={isLoading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>
            </div>
            
            <RecommendationFilters 
              filters={filters}
              onFiltersChange={handleFiltersChange}
              filterOptions={data?.filterOptions}
              isLoading={isLoading}
              type="pricing"
            />
          </div>

          {data && (
            <RecommendationMetrics metrics={data.metrics} />
          )}

          <PricingTable 
            data={data?.recommendations || []} // Pass all data, not paginated
            isLoading={isLoading}
            onMarkAsImplemented={handleMarkAsImplemented}
            currentPage={currentPage}
            totalPages={Math.ceil((data?.recommendations.length || 0) / itemsPerPage)}
            totalItems={data?.recommendations.length || 0}
            itemsPerPage={itemsPerPage}
            onPageChange={handlePageChange}
          />
        </div>
      </main>
    </div>
  );
}