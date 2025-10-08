import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { RecommendationFilters } from "@/components/recommendations/RecommendationFilters";
import { RecommendationMetrics } from "@/components/recommendations/RecommendationMetrics";
import { PromotionTable } from "@/components/recommendations/PromotionTable";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { promotionRecommendationsApi, markRecommendationAsImplemented } from "@/lib/recommendationsApi";
import { PromotionRecommendationData, RecommendationFilters as FilterTypes } from "@/types/recommendations";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { Megaphone } from "lucide-react";

export function PromotionRecommendations() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('promotion-recommendations');
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<PromotionRecommendationData | null>(null);
  const [filters, setFilters] = useState<FilterTypes>({
    category: [],
    priority: [],
    sku: []
  });
  const { toast } = useToast();

  useEffect(() => {
    loadPromotionData();
  }, []);

  const loadPromotionData = async (appliedFilters?: FilterTypes) => {
    setIsLoading(true);
    try {
      const result = await promotionRecommendationsApi.getPromotionRecommendations(appliedFilters || filters);
      setData(result);
      
      if (!result.isLiveData) {
        console.warn('🎯 Promotion recommendations loaded with offline data - Live API unavailable');
      }
    } catch (error) {
      console.error('Failed to load promotion recommendations:', error);
      toast({
        title: "Error",
        description: "Failed to load promotion recommendations. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFiltersChange = async (newFilters: FilterTypes) => {
    setFilters(newFilters);
    await loadPromotionData(newFilters);
  };

  const handleMarkAsImplemented = async (itemId: string) => {
    try {
      // Find the current item to get its current status
      const currentItem = data?.recommendations.find(item => item.id === itemId);
      if (!currentItem) {
        console.error('Item not found:', itemId);
        return;
      }
      
      // Call the API with current status
      await markRecommendationAsImplemented(itemId, currentItem.isImplemented, 'Promotion');
      
      // Update local state
      if (data) {
        const updatedItems = data.recommendations.map(item => 
          item.id === itemId ? { ...item, isImplemented: !item.isImplemented } : item
        );
        setData({ ...data, recommendations: updatedItems });
      }
      
      toast({
        title: "Status Updated",
        description: "Promotion recommendation status has been updated successfully.",
      });
    } catch (error) {
      console.error('Failed to update promotion recommendation status:', error);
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
        description: "No promotion recommendations to export.",
        variant: "destructive"
      });
      return;
    }

    // Create CSV content - adjust headers based on promotion data structure
    const headers = ['SKU', 'ASIN', 'Recommendation', 'Priority', 'Promotion Sales','Last 30 Days Units', 'Last 30 Days Revenue', 'Last 7 Days Units', 'Last 7 Days Revenue','Inbound Quantity','Available','Days Of Supply','isImplemented'];
    
    const csvContent = [
      headers.join(','),
      ...data.recommendations.map(item => [
        item.sku,
        item.asin,
        `"${item.recommendation}"`,
        item.priority.urgencyLevel,
        item.promotionSales.last30Days.units || 'N/A',
        item.promotionSales.last30Days.revenue || 'N/A',
        item.promotionSales.last7Days.units || 'N/A',
        item.promotionSales.last7Days.revenue || 'N/A',
        item.inventoryStatus.inbound || 'N/A',
        item.inventoryStatus.available || 'N/A',
        item.inventoryStatus.daysOfSupply || 'N/A',
        item.isImplemented ? 'Implemented' : 'Not Implemented'
      ].join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `promotion-recommendations-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export Successful",
      description: "Promotion recommendations have been exported successfully.",
    });
  };

  const handleRefresh = async () => {
    await loadPromotionData();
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
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Promotion Recommendations</h1>
                  <p className="text-muted-foreground text-sm sm:text-base">
                    Smart promotion strategies and deal optimization insights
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
          </div>

          {/* Show Coming Soon instead of existing content */}
          <ComingSoon
            title="Promotion Recommendations"
            description="promotion strategies and deal optimization insights are coming soon!"
            icon={<Megaphone className="h-16 w-16 text-primary" />}
          />

          {/* Keep existing code commented out for future use */}
          
          {/* <RecommendationFilters 
            filters={filters}
            onFiltersChange={handleFiltersChange}
            filterOptions={data?.filterOptions}
            isLoading={isLoading}
            type="promotion"
          />

          {data && (
            <RecommendationMetrics metrics={data.metrics} />
          )}

          <PromotionTable 
            data={data?.recommendations || []}
            isLoading={isLoading}
            onMarkAsImplemented={handleMarkAsImplemented}
          /> */}
         
        </div>
      </main>
    </div>
  );
}