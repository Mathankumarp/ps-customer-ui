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
import { campaignRecommendationsApi, markRecommendationAsImplemented } from "@/lib/recommendationsApi";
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
  const [currentPage, setCurrentPage] = useState(1);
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
        console.warn('Campaign recommendations loaded with offline data - Live API unavailable');
      }
    } catch (error) {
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
    setCurrentPage(1); // Reset to first page when filters change
    await loadCampaignData(newFilters);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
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
      await markRecommendationAsImplemented(itemId, currentItem.isImplemented, 'Campaigns');
      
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

    // Group recommendations by SKU to match table structure
    const groupedBySku = data.recommendations.reduce((acc, recommendation) => {
      const sku = recommendation.sku;
      if (!acc[sku]) {
        acc[sku] = [];
      }
      acc[sku].push(recommendation);
      return acc;
    }, {} as Record<string, typeof data.recommendations>);

    // Create CSV content with proper structure
    const headers = [
      'SKU', 'ASIN', 'Recommendation', 'Priority', 'Status',
      'Campaign Name', 'Campaign ID', 'Ad Group', 
      'Ad Spend', 'Ad Revenue', 'Units Sold Ad', 'Overall Units',
      'ACOS', 'TACOS', 'ROAS',
      'Velocity', 'Available', 'Days of Supply'
    ];
    
    const csvRows: string[] = [headers.join(',')];
    
    // Export each campaign as a separate row (no grouping)
    data.recommendations.forEach((rec) => {
      const row = [
        rec.sku,
        rec.asin || 'Unknown',
        `"${rec.recommendation}"`,
        rec.priority.urgencyLevel,
        rec.isImplemented ? 'Implemented' : 'Not Implemented',
        `"${rec.campaigns.campaignName}"`, 
        rec.campaigns.campaignId,
        `"${rec.campaigns.adGroup}"`, 
        rec.adspendRevenue.adspend,
        rec.adspendRevenue.adRevenue,
        rec.adspendRevenue.unitsSoldAd,
        rec.adspendRevenue.overAllUnits,
        rec.days30Metrics.acos,
        rec.days30Metrics.tacos,
        rec.days30Metrics.roas,
        rec.inventoryStatus.velocity,
        rec.inventoryStatus.available,
        rec.inventoryStatus.daysOfSupply
      ];
      csvRows.push(row.join(','));
    });

    const csvContent = csvRows.join('\n');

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
                    Campaign optimization and bid management insights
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
            type="campaign"/>

          {data && (
            <RecommendationMetrics metrics={data.metrics} />
          )}

          <CampaignTable 
            data={data?.recommendations || []}
            isLoading={isLoading}
            onMarkAsImplemented={handleMarkAsImplemented}
            currentPage={currentPage}
            onPageChange={handlePageChange}
          />       */}
        </div>
      </main>
    </div>
  );
}