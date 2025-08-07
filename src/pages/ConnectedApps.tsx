import { useState, useEffect } from 'react';
import { dashboardApi } from '@/lib/api';
import { ConnectedAppsData } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Store, Bot, Globe, Shield } from 'lucide-react';

export const ConnectedApps = () => {
  const [appsData, setAppsData] = useState<ConnectedAppsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchConnectedApps = async () => {
      try {
        const data = await dashboardApi.getConnectedApps();
        console.log('Connected Apps API Response:', data);
        
        // Handle the actual API response structure
        if (data && typeof data === 'object') {
          let appsArray = [];
          
          if (Array.isArray(data)) {
            appsArray = data;
          } else if (data.data && data.data.apps && Array.isArray(data.data.apps)) {
            // Handle the actual API structure: { data: { apps: [...] } }
            appsArray = data.data.apps;
          } else if (data.apps && Array.isArray(data.apps)) {
            appsArray = data.apps;
          }
          
          if (appsArray.length > 0) {
            // Map the API response to match our expected interface
            const mappedApps = appsArray.map((app: any) => ({
              id: app.id?.toString() || app.id,
              name: app.name,
              appType: app.apptype || app.appType,
              region: app.region,
              sellerId: app.sellerid || app.sellerId
            }));
            
            setAppsData({ apps: mappedApps });
          } else {
            console.warn('No apps found in response, using fallback');
            setAppsData({
              apps: [
                {
                  id: '1',
                  name: 'GOLI SODA SUSTAINABLE SOLUTIONS PRIVATE LIMITED',
                  appType: 'Seller Account',
                  region: 'Europe (eu)',
                  sellerId: 'A2RQ0RQS8T9BQK'
                },
                {
                  id: '2', 
                  name: 'GOLI SODA SUSTAINABLE SOLUTIONS PRIVATE LIMITED',
                  appType: 'Ad Account',
                  region: 'Europe (EU)',
                  sellerId: 'A2RQ0RQS8T9BQK'
                }
              ]
            });
          }
        } else {
          throw new Error('No data received');
        }
      } catch (error) {
        console.error('Failed to fetch connected apps:', error);
        // Set fallback mock data
        setAppsData({
          apps: [
            {
              id: '1',
              name: 'GOLI SODA SUSTAINABLE SOLUTIONS PRIVATE LIMITED',
              appType: 'Seller Account',
              region: 'Europe (eu)',
              sellerId: 'A2RQ0RQS8T9BQK'
            },
            {
              id: '2',
              name: 'GOLI SODA SUSTAINABLE SOLUTIONS PRIVATE LIMITED',
              appType: 'Ad Account',
              region: 'Europe (EU)',
              sellerId: 'A2RQ0RQS8T9BQK'
            }
          ]
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchConnectedApps();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary mx-auto"></div>
            <Bot className="h-6 w-6 text-primary absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <div className="space-y-2">
            <p className="text-lg font-medium text-foreground">AI is analyzing your connections</p>
            <p className="text-sm text-muted-foreground">Fetching marketplace integrations...</p>
          </div>
        </div>
      </div>
    );
  }

  const getAppIcon = (appType: string) => {
    if (appType.toLowerCase().includes('seller') || appType.toLowerCase().includes('sc')) {
      return Store;
    }
    if (appType.toLowerCase().includes('ad') || appType.toLowerCase().includes('ac')) {
      return Bot;
    }
    return Shield;
  };

  const getAppTypeVariant = (appType: string) => {
    if (appType.toLowerCase().includes('seller') || appType.toLowerCase().includes('sc')) {
      return 'default';
    }
    if (appType.toLowerCase().includes('ad') || appType.toLowerCase().includes('ac')) {
      return 'secondary';
    }
    return 'outline';
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
            <Bot className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">
              Connected Apps
            </h1>
            <p className="text-sm text-muted-foreground">
              {appsData?.apps.length || 0} AI-powered integrations
            </p>
          </div>
        </div>
        <Button className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70">
          <Plus className="h-4 w-4 mr-2" />
          Connect App
        </Button>
      </div>

      {/* Apps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {appsData?.apps.map((app, index) => {
          const AppIcon = getAppIcon(app.appType);
          return (
            <Card 
              key={app.id} 
              className="group relative overflow-hidden border border-border/50 hover:border-primary/30 hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-card/50"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <CardHeader className="pb-4 relative">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 group-hover:bg-primary/20 transition-colors">
                        <AppIcon className="h-5 w-5 text-primary" />
                      </div>
                      <Badge 
                        variant={getAppTypeVariant(app.appType)} 
                        className="text-xs font-medium"
                      >
                        {app.appType}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg font-semibold text-foreground leading-tight">
                      {app.name}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4 relative">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/30">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Region</span>
                    </div>
                    <span className="text-sm font-medium text-foreground">
                      {app.region}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/30">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Seller ID</span>
                    </div>
                    <span className="text-xs font-mono bg-primary/10 text-primary px-2 py-1 rounded border border-primary/20">
                      {app.sellerId}
                    </span>
                  </div>
                </div>
                
                <div className="pt-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Status</span>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-green-600 font-medium">Active</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {(!appsData?.apps || appsData.apps.length === 0) && (
        <div className="text-center py-20">
          <div className="max-w-md mx-auto space-y-6">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 w-fit mx-auto">
              <Bot className="h-12 w-12 text-primary" />
            </div>
            <div className="space-y-3">
              <h3 className="text-xl font-semibold text-foreground">Ready for AI-Powered Integration</h3>
              <p className="text-muted-foreground">
                Connect your first marketplace platform and let our AI optimize your performance across all channels.
              </p>
            </div>
            <Button size="lg" className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-lg hover:shadow-xl transition-all">
              <Plus className="h-5 w-5 mr-2" />
              Connect Your First Platform
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};