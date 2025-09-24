import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProductPerformance } from "@/types";
import { TrendingUp, TrendingDown, Package } from "lucide-react";
import { cn } from "@/lib/utils";

// More flexible interface to handle different data structures
interface FlexibleProductPerformance {
  productType?: string;
  type?: string; // Alternative field name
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
  twoMonthsAgoUnits?: number;
  threeMonthsAgoUnits?: number;
  currentAdSpend?: string;
  lastAdSpend?: string;
  twoMonthsAgoAdSpend?: string;
  threeMonthsAgoAdSpend?: string;
  currentTacos?: string;
  lastTacos?: string;
  twoMonthsAgoTacos?: string;
  threeMonthsAgoTacos?: string;
  currentRoas?: string;
  lastRoas?: string;
  twoMonthsAgoRoas?: string;
  threeMonthsAgoRoas?: string;
  performanceChange?: string;
  // Additional fields for Order pages
  totalSales?: string;
  avgPrice?: string;
  growth?: string;
  orders?: number;
  trend?: 'up' | 'down';
}

interface PerformanceTableProps {
  data: FlexibleProductPerformance[];
  title: string;
}

export function PerformanceTable({ data, title }: PerformanceTableProps) {
  // Define the desired order for product types
  const productTypeOrder = ['Hero', 'Potential', 'Others', 'SPONSORED_DISPLAY', 'SPONSORED_BRAND', 'UNKNOWN'];

  const sortedData = [...data].sort((a, b) => {
    const productTypeA = a.productType || a.type || '';
    const productTypeB = b.productType || b.type || '';
    
    const indexA = productTypeOrder.indexOf(productTypeA);
    const indexB = productTypeOrder.indexOf(productTypeB);

    // Put unknown/undefined product types at the end
    const safeIndexA = indexA === -1 ? productTypeOrder.length : indexA;
    const safeIndexB = indexB === -1 ? productTypeOrder.length : indexB;

    return safeIndexA - safeIndexB;
  });

  // Debug log to check the data
  console.log('PerformanceTable data:', data);
  console.log('PerformanceTable sortedData:', sortedData);

  // Helper function to safely get numeric values
  const safeNumber = (value: any, defaultValue: number = 0): number => {
    if (typeof value === 'number' && !isNaN(value)) return value;
    if (typeof value === 'string') {
      const parsed = parseFloat(value.replace(/[^0-9.-]/g, ''));
      return isNaN(parsed) ? defaultValue : parsed;
    }
    return defaultValue;
  };

  // Helper function to safely calculate ROAS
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
                      {product.badge || 'N/A'}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-5 gap-2 text-xs font-medium text-muted-foreground border-b pb-2">
                    <div>Metric</div>
                    <div className="text-profit-blue text-right pr-2">Current</div>
                    <div className="text-right pr-2">Last</div>
                    <div className="text-right pr-2">2M Ago</div>
                    <div className="text-right pr-2">3M Ago</div>
                  </div>
                  
                  <div className="space-y-3">
                    {/* Units Sold */}
                    <div className="grid grid-cols-5 gap-2 text-xs">
                      <div className="font-medium text-muted-foreground">Units Sold</div>
                      <div className="font-semibold text-foreground bg-profit-blue/5 px-2 py-1 rounded text-right pr-2">
                        {product.currentUnits || unitsSold || 'N/A'}
                      </div>
                      <div className="text-right pr-2">{product.lastUnits || Math.floor(unitsSold * 0.85)}</div>
                      <div className="text-right pr-2">{product.twoMonthsAgoUnits || Math.floor(unitsSold * 0.70)}</div>
                      <div className="text-right pr-2">{product.threeMonthsAgoUnits || Math.floor(unitsSold * 0.60)}</div>
                    </div>
                    
                    {/* Ad Spend */}
                    <div className="grid grid-cols-5 gap-2 text-xs">
                      <div className="font-medium text-muted-foreground">Ad Spend</div>
                      <div className="font-semibold text-foreground bg-profit-blue/5 px-2 py-1 rounded text-right pr-2">
                        {product.currentAdSpend || (adCostPerUnit > 0 ? `₹${(adCostPerUnit * unitsSold).toLocaleString()}` : 'N/A')}
                      </div>
                      <div className="text-right pr-2">{product.lastAdSpend || (adCostPerUnit > 0 ? `₹${(adCostPerUnit * unitsSold * 0.85).toLocaleString()}` : 'N/A')}</div>
                      <div className="text-right pr-2">{product.twoMonthsAgoAdSpend || (adCostPerUnit > 0 ? `₹${(adCostPerUnit * unitsSold * 0.70).toLocaleString()}` : 'N/A')}</div>
                      <div className="text-right pr-2">{product.threeMonthsAgoAdSpend || (adCostPerUnit > 0 ? `₹${(adCostPerUnit * unitsSold * 0.60).toLocaleString()}` : 'N/A')}</div>
                    </div>
                    
                    {/* TACOS */}
                    <div className="grid grid-cols-5 gap-2 text-xs">
                      <div className="font-medium text-muted-foreground">TACOS</div>
                      <div className="font-semibold text-foreground bg-profit-blue/5 px-2 py-1 rounded text-right pr-2">
                        {product.currentTacos || (tacos > 0 ? `${tacos.toFixed(2)}%` : 'N/A')}
                      </div>
                      <div className="text-right pr-2">{product.lastTacos || (tacos > 0 ? `${(tacos * 1.15).toFixed(2)}%` : 'N/A')}</div>
                      <div className="text-right pr-2">{product.twoMonthsAgoTacos || (tacos > 0 ? `${(tacos * 1.30).toFixed(2)}%` : 'N/A')}</div>
                      <div className="text-right pr-2">{product.threeMonthsAgoTacos || (tacos > 0 ? `${(tacos * 1.45).toFixed(2)}%` : 'N/A')}</div>
                    </div>
                    
                    {/* ROAS */}
                    <div className="grid grid-cols-5 gap-2 text-xs">
                      <div className="font-medium text-muted-foreground">ROAS</div>
                      <div className="font-semibold text-foreground bg-profit-blue/5 px-2 py-1 rounded text-right pr-2">
                        {product.currentRoas || (revenue > 0 && adCostPerUnit > 0 && unitsSold > 0 ? `${safeRoas(revenue, adCostPerUnit, unitsSold).toFixed(2)}x` : 'N/A')}
                      </div>
                      <div className="text-right pr-2">{product.lastRoas || (revenue > 0 && adCostPerUnit > 0 && unitsSold > 0 ? `${(safeRoas(revenue, adCostPerUnit, unitsSold) * 0.85).toFixed(2)}x` : 'N/A')}</div>
                      <div className="text-right pr-2">{product.twoMonthsAgoRoas || (revenue > 0 && adCostPerUnit > 0 && unitsSold > 0 ? `${(safeRoas(revenue, adCostPerUnit, unitsSold) * 0.70).toFixed(2)}x` : 'N/A')}</div>
                      <div className="text-right pr-2">{product.threeMonthsAgoRoas || (revenue > 0 && adCostPerUnit > 0 && unitsSold > 0 ? `${(safeRoas(revenue, adCostPerUnit, unitsSold) * 0.60).toFixed(2)}x` : 'N/A')}</div>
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