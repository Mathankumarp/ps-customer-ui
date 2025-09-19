import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { RecommendationFilters } from "@/components/recommendations/RecommendationFilters";
import { RecommendationMetrics } from "@/components/recommendations/RecommendationMetrics";
import { InventoryTable } from "@/components/inventory/InventoryTable";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { inventoryApi } from "@/lib/inventoryApi";
import { InventoryData, InventoryFilters as FilterTypes } from "@/types/inventory";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { Package } from "lucide-react";

export function InventoryRecommendations() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('inventory-recommendations');
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState<InventoryData | null>(null);
  const [filters, setFilters] = useState<FilterTypes>({
    category: [],
    priority: [],
    sku: []
  });
  const { toast } = useToast();

  // Load initial data
  useEffect(() => {
    loadInventoryData();
  }, []);

  const loadInventoryData = async (appliedFilters?: FilterTypes) => {
    setIsLoading(true);
    try {
      const result = await inventoryApi.getInventoryData(appliedFilters || filters);
      setData(result);
      
      if (!result.isLiveData) {
        console.warn('📦 Inventory loaded with offline data - Live API unavailable');
      }
    } catch (error) {
      console.error('Failed to load inventory data:', error);
      toast({
        title: "Error",
        description: "Failed to load inventory data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFiltersChange = async (newFilters: FilterTypes) => {
    setFilters(newFilters);
    await loadInventoryData(newFilters);
  };

  const handleMarkAsImplemented = async (itemId: string) => {
    try {
      // In a real app, this would call an API to update the item status
      console.log('Marking item as implemented:', itemId);
      
      // Update local data optimistically
      if (data) {
        const updatedItems = data.recommendations.map(item => 
          item.id === itemId ? { ...item, isImplemented: !item.isImplemented } : item
        );
        setData({ ...data, recommendations: updatedItems });
      }
      
      toast({
        title: "Status Updated",
        description: "Recommendation status has been updated successfully.",
      });
    } catch (error) {
      console.error('Failed to update item status:', error);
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
        "min-h-[calc(100vh-3.5rem)]"
      )}>
        <div className="p-4 sm:p-6 space-y-6">
          {/* Header */}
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
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Inventory Recommendations</h1>
                <p className="text-muted-foreground text-sm sm:text-base">
                  inventory management and restock recommendations
                </p>
              </div>
            </div>
            
            {/* Filters */}
            <RecommendationFilters 
              filters={filters}
              onFiltersChange={handleFiltersChange}
              filterOptions={data?.filterOptions}
              isLoading={isLoading}
              type="inventory"
            />
          </div>

          {/* Metrics */}
          {data && (
            <RecommendationMetrics metrics={data.metrics} />
          )}

          {/* Table */}
          <InventoryTable 
            data={data?.recommendations || []}
            isLoading={isLoading}
            onMarkAsImplemented={handleMarkAsImplemented}
          />
        </div>
      </main>
    </div>
  );
}