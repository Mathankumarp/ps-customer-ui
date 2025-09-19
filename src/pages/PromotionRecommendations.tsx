import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { RecommendationFilters } from "@/components/recommendations/RecommendationFilters";
import { RecommendationMetrics } from "@/components/recommendations/RecommendationMetrics";
import { PromotionTable } from "@/components/recommendations/PromotionTable";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { promotionRecommendationsApi } from "@/lib/recommendationsApi";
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
      console.log('Marking promotion recommendation as implemented:', itemId);
      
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
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Promotion Recommendations</h1>
                <p className="text-muted-foreground text-sm sm:text-base">
                  Smart promotion strategies and deal optimization insights
                </p>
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
          {/* 
          <RecommendationFilters 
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
          />
          */}
        </div>
      </main>
    </div>
  );
}