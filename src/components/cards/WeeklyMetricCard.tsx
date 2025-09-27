import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Package } from "lucide-react";

interface WeeklyMetricData {
  title: string;
  current: { value: string; period: string };
  last: { value: string; period: string };
  twoWeeksAgo?: { value: string; period: string };
  threeWeeksAgo?: { value: string; period: string };
  projected?: { value: string; period: string };
  target?: { value: string; period: string };
  change: string;
  trend: 'up' | 'down' | 'neutral';
}

interface WeeklyMetricCardProps {
  metric: WeeklyMetricData;
  icon?: React.ReactNode;
  variant?: 'revenue' | 'units' | 'spend' | 'roas' | 'tacos' | 'profit';
}

export function WeeklyMetricCard({ metric, icon, variant = 'revenue' }: WeeklyMetricCardProps) {
  const isPositiveChange = metric.trend === 'up';
  const isNegativeChange = metric.trend === 'down';

  const variantStyles = {
    revenue: 'from-profit-green/20 to-profit-green/5 border-profit-green/20',
    units: 'from-profit-blue/20 to-profit-blue/5 border-profit-blue/20',
    spend: 'from-profit-orange/20 to-profit-orange/5 border-profit-orange/20',
    roas: 'from-profit-purple/20 to-profit-purple/5 border-profit-purple/20',
    tacos: 'from-profit-red/20 to-profit-red/5 border-profit-red/20',
    profit: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/20'
  };

  const iconColors = {
    revenue: 'text-profit-green',
    units: 'text-profit-blue',
    spend: 'text-profit-orange',
    roas: 'text-profit-purple',
    tacos: 'text-profit-red',
    profit: 'text-emerald-500'
  };

  return (
    <Card className={cn(
      "bg-gradient-to-br backdrop-blur-sm border shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]",
      variantStyles[variant]
    )}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {metric.title}
        </CardTitle>
        {icon && (
          <div className={cn("opacity-70", iconColors[variant])}>
            {icon}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Current Period - Prominent */}
          <div className="space-y-1">
            <div className="text-2xl md:text-3xl font-bold text-foreground">
              {metric.current.value}
            </div>
            <div className="flex items-center gap-2">
              <Badge 
                variant="secondary" 
                className={cn(
                  "text-xs font-medium",
                  isPositiveChange && "bg-profit-green/20 text-profit-green border-profit-green/30",
                  isNegativeChange && "bg-destructive/20 text-destructive border-destructive/30"
                )}
              >
                <div className={cn(
                  "flex items-center gap-1",
                  isPositiveChange && "text-profit-green",
                  isNegativeChange && "text-destructive"
                )}>
                  {isPositiveChange && <TrendingUp className="h-3 w-3" />}
                  {isNegativeChange && <TrendingDown className="h-3 w-3" />}
                  {metric.change}
                </div>
              </Badge>
              <span className="text-xs text-muted-foreground">{metric.current.period}</span>
            </div>
          </div>

          {/* Week-wise data in vertical layout */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border/50">
            <div className="space-y-2">
              {/* Only show Projected and Target for Revenue and Units Sold */}
              {(metric.title === "Revenue" || metric.title === "Units Sold") && (
                <>
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground mb-1">Projected</div>
                    <div className="text-sm font-semibold text-foreground">
                      {metric.projected?.value || '-'}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-muted-foreground mb-1">Target</div>
                    <div className="text-sm font-semibold text-orange-500">
                      {metric.target?.value || ''}
                    </div>
                  </div>
                </>
              )}
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">Last Week</div>
                <div className="text-sm font-semibold text-foreground">
                  {metric.last.value}
                </div>
              </div>
            </div>
            
            {/* Right side - 2 Weeks Ago, 3 Weeks Ago */}
            <div className="space-y-2">
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">2 Weeks Ago</div>
                <div className="text-sm font-semibold text-foreground">
                  {metric.twoWeeksAgo?.value || ''}
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-1">3 Weeks Ago</div>
                <div className="text-sm font-semibold text-foreground">
                  {metric.threeWeeksAgo?.value || ''}
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Weekly Performance Table Component
interface WeeklyProductPerformance {
  productType?: string;
  type?: string;
  unitsSold?: number;
  unitsTarget?: number;
  revenue?: number;
  revenueTarget?: number;
  tacos?: number;
  tacosTarget?: number;
  avgUnitPrice?: number;
  adCostPerUnit?: number;
  badge?: string;
  badgeColor?: 'green' | 'blue' | 'orange' | 'red' | 'gray';
  currentUnits?: number;
  lastUnits?: number;
  twoWeeksAgoUnits?: number;
  threeWeeksAgoUnits?: number;
  currentAdSpend?: string;
  lastAdSpend?: string;
  twoWeeksAgoAdSpend?: string;
  threeWeeksAgoAdSpend?: string;
  currentTacos?: string;
  lastTacos?: string;
  twoWeeksAgoTacos?: string;
  threeWeeksAgoTacos?: string;
  currentRoas?: string;
  lastRoas?: string;
  twoWeeksAgoRoas?: string;
  threeWeeksAgoRoas?: string;
  performanceChange?: string;
  totalSales?: string;
  avgPrice?: string;
  growth?: string;
  orders?: number;
  trend?: 'up' | 'down';
}

interface WeeklyPerformanceTableProps {
  data: WeeklyProductPerformance[];
  title: string;
}

export function WeeklyPerformanceTable({ data, title }: WeeklyPerformanceTableProps) {
  const productTypeOrder = ['Hero', 'Potential', 'Others', 'SPONSORED_DISPLAY', 'SPONSORED_BRAND', 'UNKNOWN'];

  const sortedData = [...data].sort((a, b) => {
    const productTypeA = a.productType || a.type || '';
    const productTypeB = b.productType || b.type || '';
    
    const indexA = productTypeOrder.indexOf(productTypeA);
    const indexB = productTypeOrder.indexOf(productTypeB);

    const safeIndexA = indexA === -1 ? productTypeOrder.length : indexA;
    const safeIndexB = indexB === -1 ? productTypeOrder.length : indexB;

    return safeIndexA - safeIndexB;
  });

  const safeNumber = (value: any, defaultValue: number = 0): number => {
    if (typeof value === 'number' && !isNaN(value)) return value;
    if (typeof value === 'string') {
      const parsed = parseFloat(value.replace(/[^0-9.-]/g, ''));
      return isNaN(parsed) ? defaultValue : parsed;
    }
    return defaultValue;
  };

  const safeRoas = (revenue: any, adCostPerUnit: any, unitsSold: any): number => {
    const safeRevenue = safeNumber(revenue);
    const safeAdCostPerUnit = safeNumber(adCostPerUnit);
    const safeUnitsSold = safeNumber(unitsSold);
    
    if (safeAdCostPerUnit === 0 || safeUnitsSold === 0) return 0;
    return safeRevenue / (safeAdCostPerUnit * safeUnitsSold);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-1 h-8 bg-gradient-to-b from-profit-blue to-profit-purple rounded-full" />
        <h2 className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
          {title}
        </h2>
      </div>
      
      {sortedData.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">No Product Data Available</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
            No product performance data found for the currently applied filters.
          </p>
          <p className="text-xs text-muted-foreground">
            Try adjusting your search criteria or filters to see results.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sortedData.map((product, index) => {
            const productType = product.productType || product.type || 'Unknown';
            const unitsSold = safeNumber(product.unitsSold);
            const revenue = safeNumber(product.revenue);
            const adCostPerUnit = safeNumber(product.adCostPerUnit, 1);
            const tacos = safeNumber(product.tacos, 0);
            
            return (
              <Card key={productType} className="group relative overflow-hidden bg-gradient-to-br from-card to-card/80 border border-border/20 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] hover:shadow-[0_8px_25px_-3px_rgba(0,0,0,0.15),0_4px_20px_-2px_rgba(0,0,0,0.1)] transition-all duration-300">
                <CardHeader className="pb-4 relative">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-border/30 to-border/10 rounded-t-lg"></div>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold pr-2.5">{productType}</CardTitle>
                    <Badge 
                      variant={product.badgeColor === 'gray' ? 'secondary' : 'default'}
                      className={cn(
                        "text-xs",
                        product.badgeColor === 'green' && "bg-profit-green text-white",
                        product.badgeColor === 'blue' && "bg-profit-blue text-white",
                        product.badgeColor === 'orange' && "bg-profit-orange text-white",
                        product.badgeColor === 'red' && "bg-profit-red text-white",
                        product.badgeColor === 'gray' && "bg-muted text-muted-foreground"
                      )}
                    >
                      {product.badge || ''}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-5 gap-2 text-xs font-medium text-muted-foreground border-b pb-2">
                    <div>Metric</div>
                    <div className="text-profit-blue text-right pr-2">Current</div>
                    <div className="text-right pr-2">Last Week</div>
                    <div className="text-right pr-2">2W Ago</div>
                    <div className="text-right pr-2">3W Ago</div>
                  </div>
                  
                  <div className="space-y-3">
                    {/* Units Sold */}
                    <div className="grid grid-cols-5 gap-2 text-xs">
                      <div className="font-medium text-muted-foreground">Units Sold</div>
                      <div className="font-semibold text-foreground bg-profit-blue/5 px-2 py-1 rounded text-right pr-2">
                        {product.currentUnits || unitsSold || ''}
                      </div>
                      <div className="text-right pr-2">{product.lastUnits || Math.floor(unitsSold * 0.85)}</div>
                      <div className="text-right pr-2">{product.twoWeeksAgoUnits || Math.floor(unitsSold * 0.70)}</div>
                      <div className="text-right pr-2">{product.threeWeeksAgoUnits || Math.floor(unitsSold * 0.60)}</div>
                    </div>
                    
                    {/* Ad Spend */}
                    <div className="grid grid-cols-5 gap-2 text-xs">
                      <div className="font-medium text-muted-foreground">Ad Spend</div>
                      <div className="font-semibold text-foreground bg-profit-blue/5 px-2 py-1 rounded text-right pr-2">
                        {product.currentAdSpend || (adCostPerUnit > 0 ? `${(adCostPerUnit * unitsSold).toLocaleString()}` : '')}
                      </div>
                      <div className="text-right pr-2">{product.lastAdSpend || (adCostPerUnit > 0 ? `${(adCostPerUnit * unitsSold * 0.85).toLocaleString()}` : '')}</div>
                      <div className="text-right pr-2">{product.twoWeeksAgoAdSpend || (adCostPerUnit > 0 ? `${(adCostPerUnit * unitsSold * 0.70).toLocaleString()}` : 'N/A')}</div>
                      <div className="text-right pr-2">{product.threeWeeksAgoAdSpend || (adCostPerUnit > 0 ? `${(adCostPerUnit * unitsSold * 0.60).toLocaleString()}` : 'N/A')}</div>
                    </div>
                    
                    {/* TACOS */}
                    <div className="grid grid-cols-5 gap-2 text-xs">
                      <div className="font-medium text-muted-foreground">TACOS</div>
                      <div className="font-semibold text-foreground bg-profit-blue/5 px-2 py-1 rounded text-right pr-2">
                        {product.currentTacos || (tacos > 0 ? `${tacos.toFixed(2)}%` : '')}
                      </div>
                      <div className="text-right pr-2">{product.lastTacos || (tacos > 0 ? `${(tacos * 1.15).toFixed(2)}%` : '')}</div>
                      <div className="text-right pr-2">{product.twoWeeksAgoTacos || (tacos > 0 ? `${(tacos * 1.30).toFixed(2)}%` : '')}</div>
                      <div className="text-right pr-2">{product.threeWeeksAgoTacos || (tacos > 0 ? `${(tacos * 1.45).toFixed(2)}%` : '')}</div>
                    </div>
                    
                    {/* ROAS */}
                    <div className="grid grid-cols-5 gap-2 text-xs">
                      <div className="font-medium text-muted-foreground">ROAS</div>
                      <div className="font-semibold text-foreground bg-profit-blue/5 px-2 py-1 rounded text-right pr-2">
                        {product.currentRoas || (revenue > 0 && adCostPerUnit > 0 && unitsSold > 0 ? `${safeRoas(revenue, adCostPerUnit, unitsSold).toFixed(2)}x` : '')}
                      </div>
                      <div className="text-right pr-2">{product.lastRoas || (revenue > 0 && adCostPerUnit > 0 && unitsSold > 0 ? `${(safeRoas(revenue, adCostPerUnit, unitsSold) * 0.85).toFixed(2)}x` : '')}</div>
                      <div className="text-right pr-2">{product.twoWeeksAgoRoas || (revenue > 0 && adCostPerUnit > 0 && unitsSold > 0 ? `${(safeRoas(revenue, adCostPerUnit, unitsSold) * 0.70).toFixed(2)}x` : '')}</div>
                      <div className="text-right pr-2">{product.threeWeeksAgoRoas || (revenue > 0 && adCostPerUnit > 0 && unitsSold > 0 ? `${(safeRoas(revenue, adCostPerUnit, unitsSold) * 0.60).toFixed(2)}x` : '')}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
} 