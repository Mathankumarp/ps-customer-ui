import { useState, useEffect } from 'react';
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { dashboardApi } from "@/lib/api";
import { 
  ShoppingCart, 
  TrendingUp, 
  Package, 
  Link, 
  CheckCircle, 
  AlertCircle,
  Settings,
  ExternalLink,
  RefreshCw
} from "lucide-react";
import { stringify } from 'querystring';

interface ConnectedApp {
  id: string;
  name: string;
  description?: string;
  appType: string;
  region: string;
  sellerId: string;
  status?: 'connected' | 'pending';
  lastSync?: string;
  metrics?: Record<string, any>;
}

export function ConnectedApps() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('apps');
  const [connectedApps, setConnectedApps] = useState<ConnectedApp[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Load connected apps data
  const loadConnectedApps = async () => {
    setLoading(true);
    try {
      const response = await dashboardApi.getConnectedApps();
      // console.log("app data",stringify(response))
      console.log("app data",response)
      
      // Transform API data to match our component interface
      const transformedApps = response.data.apps.map((app: any) => ({
        id: app.id,
        name: app.name,
        description: `${app.apptype} - ${app.region}`,
        appType: app.apptype,
        region: app.region,
        sellerId: app.sellerid,
        status: 'connected' as const,
        lastSync: '2 hours ago', // Mock for now
        metrics: app.apptype === 'Seller Account' 
          ? { orders: 245, revenue: "$12,450" }
          : { campaigns: 23, spend: "$5,200" }
      }));
      console.log("transformedApps",transformedApps)
      
      setConnectedApps(transformedApps);
      
      if (!response.success) {
        toast({
          title: "Using offline data",
          description: "Live data unavailable, showing cached results",
          variant: "default",
        });
      }
    } catch (error) {
      console.error('Failed to load connected apps:', error);
      
      // Fallback to mock data
      const mockApps = [
        {
          id: '1',
          name: "Amazon Seller Central",
          description: "E-commerce marketplace integration",
          appType: "Seller Account",
          region: "North America",
          sellerId: "A2RQ0RQS8T9BQK",
          status: "connected" as const,
          lastSync: "2 hours ago",
          metrics: { orders: 245, revenue: "$12,450" }
        },
        {
          id: '2',
          name: "Google Analytics",
          description: "Web analytics and reporting",
          appType: "Analytics",
          region: "Global",
          sellerId: "GA-123456",
          status: "connected" as const,
          lastSync: "1 hour ago",
          metrics: { sessions: "5.2K", conversion: "3.4%" }
        },
        {
          id: '3',
          name: "Inventory Management",
          description: "Stock and warehouse management",
          appType: "Inventory",
          region: "Multi-region",
          sellerId: "INV-789",
          status: "connected" as const,
          lastSync: "30 minutes ago",
          metrics: { products: 1234, lowStock: 23 }
        },
        {
          id: '4',
          name: "Marketing Platform",
          description: "Campaign and ad management",
          appType: "Advertising",
          region: "Global",
          sellerId: "ADS-456",
          status: "pending" as const,
          lastSync: "Never",
          metrics: { campaigns: 0, spend: "$0" }
        }
      ];
      
      setConnectedApps(mockApps);
      
      toast({
        title: "Error loading data",
        description: "Using offline data as fallback",
        variant: "default",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConnectedApps();
  }, []);

  const handleRefresh = () => {
    loadConnectedApps();
    toast({
      title: "Apps refreshed",
      description: "Connected apps data has been updated",
    });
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
        "transition-all duration-300 ease-in-out pt-8 pb-8 px-8",
        sidebarCollapsed ? "md:ml-16" : "md:ml-64",
        "bg-gradient-to-br from-background via-background to-muted/30 min-h-[calc(100vh-3.5rem)]"
      )}>
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-1 h-8 bg-gradient-to-b from-profit-blue to-profit-purple rounded-full" />
                <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                  Connected Apps
                </h1>
              </div>
              <p className="text-muted-foreground">
                Manage your connected applications and integrations
              </p>
            </div>
            <Button 
              variant="outline" 
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
              Refresh
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-[50vh]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading connected apps...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Connected Apps Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {connectedApps.map((app) => {
                 const isConnected = app.status === 'connected';
                 
                 // Get app type badge text
                 const getAppTypeDisplay = (appType: string) => {
                   if (appType.toLowerCase().includes('seller')) return 'AMAZON_SC';
                   if (appType.toLowerCase().includes('advertising')) return 'AMAZON_AC';
                   return appType.toUpperCase();
                 };

                 return (
                  <Card key={app.id} className="bg-card/50 backdrop-blur-sm border border-border/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        {/* App Type Badge */}
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center">
                            <ShoppingCart className="h-4 w-4 text-primary" />
                          </div>
                          <Badge 
                            variant="secondary"
                            className="bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 font-mono text-xs px-2 py-1"
                          >
                            {getAppTypeDisplay(app.appType)}
                          </Badge>
                        </div>
                        
                        {/* Company Name */}
                        <div>
                          <h3 className="text-lg font-semibold text-foreground">
                            {app.name === "Amazon Seller Central" ? "Threadmill" : app.name}
                          </h3>
                        </div>
                        
                        {/* Region */}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <div className="w-4 h-4 rounded-full bg-muted-foreground/20 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-muted-foreground/60"></div>
                          </div>
                          <span className="font-medium">Region</span>
                          <span className="ml-auto">{app.region === "North America" ? "US" : app.region}</span>
                        </div>
                        
                        {/* Seller ID */}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <div className="w-4 h-4 rounded-full bg-muted-foreground/20 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-muted-foreground/60"></div>
                          </div>
                          <span className="font-medium">Seller ID</span>
                          <span className="ml-auto">{app.sellerId === "North America" ? "US" : app.sellerId}</span>
                        </div>
                        
                        {/* Status */}
                        <div className="flex items-center justify-between pt-2 border-t border-border/50">
                          <span className="text-sm font-medium text-muted-foreground">Status</span>
                          <div className="flex items-center gap-2">
                            <div className={cn(
                              "w-2 h-2 rounded-full",
                              isConnected ? "bg-green-500" : "bg-orange-500"
                            )}></div>
                            <span className={cn(
                              "text-sm font-medium",
                              isConnected ? "text-green-600 dark:text-green-400" : "text-orange-600 dark:text-orange-400"
                            )}>
                              {isConnected ? "Active" : "Pending"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Add New App Section */}
            <div className="mt-12">
              <Card className="bg-gradient-to-br from-muted/30 to-muted/10 border-dashed border-2 border-muted-foreground/20">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <div className="p-4 rounded-full bg-muted/50 mb-4">
                    <Link className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Connect New App</h3>
                  <p className="text-muted-foreground text-center mb-6 max-w-md">
                    Integrate with more platforms to expand your business insights and automation capabilities.
                  </p>
                  <Button>
                    <Link className="h-4 w-4 mr-2" />
                    Browse Integrations
                  </Button>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </main>
    </div>
  );
}