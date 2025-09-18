import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SortableHeader } from "@/components/ui/sortable-header";
import { Eye, CheckCircle2, Circle, Percent, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSorting } from "@/hooks/useSorting";
import { PromotionRecommendation } from "@/types/recommendations";

interface PromotionTableProps {
  data: PromotionRecommendation[];
  isLoading: boolean;
  onMarkAsImplemented: (id: string) => void;
}

interface DetailedViewProps {
  recommendation: PromotionRecommendation;
  onClose: () => void;
}

function DetailedView({ recommendation, onClose }: DetailedViewProps) {
  return (
    <Card className="mt-6 border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Promotion Details - {recommendation.sku}</CardTitle>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close Details
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <h4 className="font-medium text-muted-foreground">Product Info</h4>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium">SKU:</span> {recommendation.sku}</p>
              <p><span className="font-medium">ASIN:</span> {recommendation.asin}</p>
              <p><span className="font-medium">Date:</span> {new Date(recommendation.date).toLocaleDateString()}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium text-muted-foreground">Sales Performance (30 Days)</h4>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium">Sales:</span> {recommendation.salesRevenue.last30Days.sales}</p>
              <p><span className="font-medium">Revenue:</span> ${recommendation.salesRevenue.last30Days.revenue.toLocaleString()}</p>
              <p><span className="font-medium">Promo Sales:</span> {recommendation.promotionSales.last30Days.sales}</p>
              <p><span className="font-medium">Promo Revenue:</span> ${recommendation.promotionSales.last30Days.revenue.toLocaleString()}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium text-muted-foreground">Inventory Status</h4>
            <div className="space-y-1 text-sm">
              <p><span className="font-medium">Inbound:</span> {recommendation.inventoryStatus.inbound}</p>
              <p><span className="font-medium">Available:</span> {recommendation.inventoryStatus.available}</p>
              <p><span className="font-medium">Days of Supply:</span> {recommendation.inventoryStatus.daysOfSupply} days</p>
            </div>
          </div>
        </div>
        
        <div className="border-t pt-4">
          <h4 className="font-medium mb-2">Recommendation</h4>
          <p className="text-muted-foreground">{recommendation.recommendation}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function PromotionTable({ data, isLoading, onMarkAsImplemented }: PromotionTableProps) {
  const [selectedRecommendation, setSelectedRecommendation] = useState<PromotionRecommendation | null>(null);
  const { sortedData, sortConfig, handleSort } = useSorting(data, 'sku');

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'bg-profit-red text-profit-red-foreground';
      case 'Medium':
        return 'bg-profit-orange text-profit-orange-foreground';
      case 'Low':
        return 'bg-profit-green text-profit-green-foreground';
      default:
        return 'bg-profit-gray text-profit-gray-foreground';
    }
  };

  const handleViewDetails = (recommendation: PromotionRecommendation) => {
    setSelectedRecommendation(recommendation);
    setTimeout(() => {
      const detailsElement = document.getElementById('recommendation-details');
      if (detailsElement) {
        detailsElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Promotion Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex space-x-4">
                <Skeleton className="h-12 w-12" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Promotion Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-4">
              <Percent className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No Promotion Recommendations Available</p>
              <p className="text-sm">Promotion recommendations will appear here when available.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Percent className="h-5 w-5" />
            Promotion Recommendations Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <SortableHeader 
                    sortKey="sku" 
                    currentSortKey={sortConfig.key} 
                    sortDirection={sortConfig.direction} 
                    onSort={handleSort}
                  >
                    Product Info
                  </SortableHeader>
                  <SortableHeader 
                    sortKey="salesRevenue" 
                    currentSortKey={sortConfig.key} 
                    sortDirection={sortConfig.direction} 
                    onSort={handleSort}
                  >
                    Sales / Revenue
                  </SortableHeader>
                  <SortableHeader 
                    sortKey="promotionSales" 
                    currentSortKey={sortConfig.key} 
                    sortDirection={sortConfig.direction} 
                    onSort={handleSort}
                  >
                    Promotion Sales
                  </SortableHeader>
                  <SortableHeader 
                    sortKey="inventoryStatus" 
                    currentSortKey={sortConfig.key} 
                    sortDirection={sortConfig.direction} 
                    onSort={handleSort}
                  >
                    Inventory Status
                  </SortableHeader>
                  <SortableHeader 
                    sortKey="recommendation" 
                    currentSortKey={sortConfig.key} 
                    sortDirection={sortConfig.direction} 
                    onSort={handleSort}
                  >
                    Recommendation
                  </SortableHeader>
                  <SortableHeader 
                    sortKey="priority" 
                    currentSortKey={sortConfig.key} 
                    sortDirection={sortConfig.direction} 
                    onSort={handleSort}
                  >
                    Priority
                  </SortableHeader>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedData.map((recommendation) => (
                  <TableRow key={recommendation.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-bold text-sm">{recommendation.sku}</div>
                        <div className="text-xs text-muted-foreground">{recommendation.asin}</div>
                        <Badge variant="outline" className="text-xs">ASIN</Badge>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="text-muted-foreground">Last 30 days</span>
                          <div>Sales: <span className="font-medium">{recommendation.salesRevenue.last30Days.sales}</span></div>
                          <div>Revenue: <span className="font-medium">${recommendation.salesRevenue.last30Days.revenue.toLocaleString()}</span></div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Last 7 days</span>
                          <div>Sales: <span className="font-medium">{recommendation.salesRevenue.last7Days.sales}</span></div>
                          <div>Revenue: <span className="font-medium">${recommendation.salesRevenue.last7Days.revenue.toLocaleString()}</span></div>
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="text-muted-foreground">Last 30 days</span>
                          <div>Sales: <span className="font-medium">{recommendation.promotionSales.last30Days.sales}</span></div>
                          <div>Revenue: <span className="font-medium">${recommendation.promotionSales.last30Days.revenue.toLocaleString()}</span></div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Last 7 days</span>
                          <div>Sales: <span className="font-medium">{recommendation.promotionSales.last7Days.sales}</span></div>
                          <div>Revenue: <span className="font-medium">${recommendation.promotionSales.last7Days.revenue.toLocaleString()}</span></div>
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-1 text-xs">
                        <div>Inbound: <span className="font-medium">{recommendation.inventoryStatus.inbound}</span></div>
                        <div>Available: <span className="font-medium">{recommendation.inventoryStatus.available}</span></div>
                        <div>Days of Supply: <span className="font-medium">{recommendation.inventoryStatus.daysOfSupply}</span></div>
                      </div>
                    </TableCell>
                    
                    <TableCell className="max-w-xs">
                      <p className="text-xs text-muted-foreground truncate">{recommendation.recommendation}</p>
                    </TableCell>
                    
                    <TableCell>
                      <Badge className={cn("text-xs", getPriorityColor(recommendation.priority))}>
                        {recommendation.priority}
                      </Badge>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewDetails(recommendation)}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant={recommendation.isImplemented ? "secondary" : "outline"}
                          onClick={() => onMarkAsImplemented(recommendation.id)}
                        >
                          {recommendation.isImplemented ? (
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                          ) : (
                            <Circle className="h-3 w-3 mr-1" />
                          )}
                          {recommendation.isImplemented ? "Implemented" : "Mark Done"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Detailed View */}
      {selectedRecommendation && (
        <div id="recommendation-details">
          <DetailedView 
            recommendation={selectedRecommendation}
            onClose={() => setSelectedRecommendation(null)}
          />
        </div>
      )}
    </div>
  );
}