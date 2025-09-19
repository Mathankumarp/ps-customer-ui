import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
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
      console.log('Marking campaign recommendation as implemented:', itemId);
      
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
          </div>

          {/* Show Coming Soon instead of existing content */}
          <ComingSoon
            title="Campaign Recommendations"
            description="campaign optimization and bid management insights are coming soon!"
            icon={<Target className="h-16 w-16 text-primary" />}
          />

          {/* Keep existing code commented out for future use */}
          {/* 
          <RecommendationFilters 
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
          />
          */}
        </div>
      </main>
    </div>
  );
}