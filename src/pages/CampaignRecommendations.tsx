import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Download, RefreshCw } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { RecommendationFilters } from "@/components/recommendations/RecommendationFilters";
import { RecommendationMetrics } from "@/components/recommendations/RecommendationMetrics";
import { CampaignTable } from "@/components/recommendations/CampaignTable";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { campaignRecommendationsApi } from "@/lib/recommendationsApi";
import { CampaignRecommendationData, RecommendationFilters as FilterTypes } from "@/types/recommendations";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { Target } from "lucide-react";

export function CampaignRecommendations() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('campaign-recommendations');
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<CampaignRecommendationData | null>(null);
  const [filters, setFilters] = useState<FilterTypes>({
    category: [],
    priority: [],
    sku: []
  });
  const { toast } = useToast();

  useEffect(() => {
    loadCampaignData();
  }, []);

  const loadCampaignData = async (appliedFilters?: FilterTypes) => {
    setIsLoading(true);
    try {
      const result = await campaignRecommendationsApi.getCampaignRecommendations(appliedFilters || filters);
      setData(result);
      
      if (!result.isLiveData) {
        console.warn('📊 Campaign recommendations loaded with offline data - Live API unavailable');
      }
    } catch (error) {
      console.error('Failed to load campaign recommendations:', error);
      toast({
        title: "Error",
        description: "Failed to load campaign recommendations. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFiltersChange = async (newFilters: FilterTypes) => {
    setFilters(newFilters);
    await loadCampaignData(newFilters);
  };

  const handleMarkAsImplemented = async (itemId: string) => {
    try {
      // Find the current item to get its current status
      const currentItem = data?.recommendations.find(item => item.id === itemId);
      if (!currentItem) {
        console.error('Item not found:', itemId);
        return;
      }

      console.log('Toggling campaign recommendation status:', itemId, 'from', currentItem.isImplemented, 'to', !currentItem.isImplemented);
      
      // Call the API with current status
      await campaignRecommendationsApi.markAsImplemented(itemId, currentItem.isImplemented);
      
      // Update local state
      if (data) {
        const updatedItems = data.recommendations.map(item => 
          item.id === itemId ? { ...item, isImplemented: !item.isImplemented } : item
        );
        setData({ ...data, recommendations: updatedItems });
      }
      
      toast({
        title: "Status Updated",
        description: "Campaign recommendation status has been updated successfully.",
      });
    } catch (error) {
      console.error('Failed to update campaign recommendation status:', error);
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
        description: "No campaign recommendations to export.",
        variant: "destructive"
      });
      return;
    }

    // Create CSV content - using correct properties from CampaignRecommendation type
    const headers = ['SKU', 'ASIN', 'Recommendation', 'Priority', 'Campaign Name', 'Campaign ID', 'Ad Group', 'Ad Spend', 'Ad Revenue', 'Units Sold Ad', 'Overall Units', 'ACOS', 'TACOS', 'ROAS', 'Velocity', 'Available', 'Days of Supply', 'Status'];
    
    const csvContent = [
      headers.join(','),
      ...data.recommendations.map(item => [
        item.sku,
        item.asin,
        `"${item.recommendation}"`,
        item.priority.urgencyLevel,
        item.campaigns.campaignName,
        item.campaigns.campaignId,
        item.campaigns.adGroup,
        item.adspendRevenue.adspend,
        item.adspendRevenue.adRevenue,
        item.adspendRevenue.unitsSoldAd,
        item.adspendRevenue.overAllUnits,
        item.days7Metrics.acos,
        item.days7Metrics.tacos,
        item.days7Metrics.roas,
        item.inventoryStatus.velocity,
        item.inventoryStatus.available,
        item.inventoryStatus.daysOfSupply,
        item.isImplemented ? 'Implemented' : 'Not Implemented'
      ].join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `campaign-recommendations-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export Successful",
      description: "Campaign recommendations have been exported successfully.",
    });
  };

  const handleRefresh = async () => {
    await loadCampaignData();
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
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Campaign Recommendations</h1>
                  <p className="text-muted-foreground text-sm sm:text-base">
                    AI-driven campaign optimization and bid management insights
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
            title="Campaign Recommendations"
            description="Campaign optimization and bid management insights are coming soon!"
            icon={<Target className="h-16 w-16 text-primary" />}
          />

          {/* Keep existing code commented out for future use */}
          
          {/* <RecommendationFilters 
            filters={filters}
            onFiltersChange={handleFiltersChange}
            filterOptions={data?.filterOptions}
            isLoading={isLoading}
            type="campaign"
          />

          {data && (
            <RecommendationMetrics metrics={data.metrics} />
          )}

          <CampaignTable 
            data={data?.recommendations || []}
            isLoading={isLoading}
            onMarkAsImplemented={handleMarkAsImplemented}
          /> */}
         
        </div>
      </main>
    </div>
  );
}