import { useState } from 'react';
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingCart, 
  TrendingUp, 
  Package, 
  Link, 
  CheckCircle, 
  AlertCircle,
  Settings,
  ExternalLink
} from "lucide-react";

const connectedApps = [
  {
    id: 1,
    name: "Amazon Seller Central",
    description: "E-commerce marketplace integration",
    status: "connected",
    icon: ShoppingCart,
    lastSync: "2 hours ago",
    metrics: { orders: 245, revenue: "$12,450" }
  },
  {
    id: 2,
    name: "Google Analytics",
    description: "Web analytics and reporting",
    status: "connected",
    icon: TrendingUp,
    lastSync: "1 hour ago",
    metrics: { sessions: "5.2K", conversion: "3.4%" }
  },
  {
    id: 3,
    name: "Inventory Management",
    description: "Stock and warehouse management",
    status: "connected",
    icon: Package,
    lastSync: "30 minutes ago",
    metrics: { products: 1234, lowStock: 23 }
  },
  {
    id: 4,
    name: "Marketing Platform",
    description: "Campaign and ad management",
    status: "pending",
    icon: Link,
    lastSync: "Never",
    metrics: { campaigns: 0, spend: "$0" }
  }
];

export function ConnectedApps() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('apps');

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
        "bg-gradient-to-br from-background via-background to-muted/30 min-h-[calc(100vh-3.5rem)]"
      )}>
        {/* Header Section */}
        <div className="mb-8">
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

        {/* Connected Apps Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {connectedApps.map((app) => {
            const IconComponent = app.icon;
            const isConnected = app.status === 'connected';
            
            return (
              <Card key={app.id} className="bg-gradient-to-br from-card to-card/80 border-0 shadow-card hover:shadow-card-hover transition-all duration-300">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "p-2 rounded-lg",
                        isConnected 
                          ? "bg-green-500/20 text-green-600 dark:text-green-400" 
                          : "bg-orange-500/20 text-orange-600 dark:text-orange-400"
                      )}>
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{app.name}</CardTitle>
                      </div>
                    </div>
                    <Badge 
                      variant={isConnected ? "default" : "secondary"}
                      className={cn(
                        "flex items-center gap-1",
                        isConnected 
                          ? "bg-green-500/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800" 
                          : "bg-orange-500/20 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800"
                      )}
                    >
                      {isConnected ? (
                        <CheckCircle className="h-3 w-3" />
                      ) : (
                        <AlertCircle className="h-3 w-3" />
                      )}
                      {isConnected ? "Connected" : "Pending"}
                    </Badge>
                  </div>
                  <CardDescription className="text-sm">
                    {app.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-4">
                    {/* Last Sync */}
                    <div className="text-sm text-muted-foreground">
                      <span className="font-medium">Last sync:</span> {app.lastSync}
                    </div>
                    
                    {/* Metrics */}
                    {isConnected && (
                      <div className="grid grid-cols-2 gap-4 p-3 bg-muted/30 rounded-lg">
                        {Object.entries(app.metrics).map(([key, value]) => (
                          <div key={key} className="text-center">
                            <div className="text-lg font-semibold">{value}</div>
                            <div className="text-xs text-muted-foreground capitalize">
                              {key}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {/* Actions */}
                    <div className="flex gap-2">
                      {isConnected ? (
                        <>
                          <Button variant="outline" size="sm" className="flex-1">
                            <Settings className="h-4 w-4 mr-2" />
                            Configure
                          </Button>
                          <Button variant="outline" size="sm" className="flex-1">
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View
                          </Button>
                        </>
                      ) : (
                        <Button className="w-full" size="sm">
                          <Link className="h-4 w-4 mr-2" />
                          Connect
                        </Button>
                      )}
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
      </main>
    </div>
  );
}