import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SortableHeader } from "@/components/ui/sortable-header";
import { Eye, CheckCircle2, Circle, Percent, Package, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSorting } from "@/hooks/useSorting";
import { PromotionRecommendation } from "@/types/recommendations";
import Pagination from '@/components/ui/pagination';

interface PromotionTableProps {
  data: PromotionRecommendation[];
  isLoading: boolean;
  onMarkAsImplemented: (id: string) => void;
  // Add pagination props
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
  itemsPerPage?: number;
  onPageChange?: (page: number) => void;
}

const ITEMS_PER_PAGE = 10;

export function PromotionTable({ 
  data, 
  isLoading, 
  onMarkAsImplemented,
  currentPage: externalCurrentPage = 1,
  totalPages: externalTotalPages,
  totalItems = 0,
  itemsPerPage = ITEMS_PER_PAGE,
  onPageChange
}: PromotionTableProps) {
  const [selectedRecommendation, setSelectedRecommendation] = useState<PromotionRecommendation | null>(null);
  const [copiedSku, setCopiedSku] = useState<string | null>(null);
  const [copiedAsin, setCopiedAsin] = useState<string | null>(null);
  const { sortedData, sortConfig, handleSort } = useSorting(data, 'sku');

  // Use external pagination if provided, otherwise use internal pagination
  const currentPage = externalCurrentPage || 1;
  const totalPages = externalTotalPages || Math.ceil(sortedData.length / ITEMS_PER_PAGE);
  
  // Calculate pagination
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedData = sortedData.slice(startIndex, endIndex);

  // Handle page change
  const handlePageChange = (page: number) => {
    if (onPageChange) {
      onPageChange(page);
    }
  };

  // Handle SKU copy
  const handleSkuCopy = async (sku: string) => {
    try {
      await navigator.clipboard.writeText(sku);
      setCopiedSku(sku);
      
      setTimeout(() => {
        setCopiedSku(null);
      }, 2000);
    } catch (err) {
      console.error('Failed to copy SKU:', err);
    }
  };

  const handleAsinCopy = async (asin: string) => {
    try {
      await navigator.clipboard.writeText(asin);
      setCopiedAsin(asin);
      
      setTimeout(() => {
        setCopiedAsin(null);
      }, 2000);
    } catch (err) {
      console.error('Failed to copy ASIN:', err);
    }
  };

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
        
        {/* Pagination at top */}
        <CardContent className="pt-0">
          <Pagination
            total={totalItems || sortedData.length}
            current={currentPage}
            itemsPerPage={ITEMS_PER_PAGE}
            onPageChange={handlePageChange}
          />
        </CardContent>
        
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
                    sortKey="unitsRevenue.last30Days.units" 
                    currentSortKey={sortConfig.key} 
                    sortDirection={sortConfig.direction} 
                    onSort={handleSort}
                  >
                    Sales / Revenue
                  </SortableHeader>
                  <SortableHeader 
                    sortKey="promotionSales.last30Days.units" 
                    currentSortKey={sortConfig.key} 
                    sortDirection={sortConfig.direction} 
                    onSort={handleSort}
                  >
                    Promotion Sales
                  </SortableHeader>
                  <SortableHeader 
                    sortKey="inventoryStatus.available" 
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
                    sortKey="priority.urgencyLevel" 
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
                {paginatedData.map((recommendation) => (
                  <TableRow key={recommendation.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="space-y-1">
                        {/* SKU with Copy */}
                        <div className="flex items-center gap-2 group">
                          <div className="font-bold text-sm">{recommendation.sku}</div>
                          <button
                            onClick={() => handleSkuCopy(recommendation.sku)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-muted rounded"
                            title="Copy SKU to clipboard"
                          >
                            <Copy className="h-3 w-3 text-muted-foreground hover:text-primary" />
                          </button>
                          {copiedSku === recommendation.sku && (
                            <span className="text-xs text-green-600 font-medium">Copied!</span>
                          )}
                        </div>

                        {/* ASIN with Copy */}
                        <div className="flex items-center gap-2 group">
                          <div className="text-xs text-muted-foreground">{recommendation.asin}</div>
                          <button
                            onClick={() => handleAsinCopy(recommendation.asin)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-muted rounded"
                            title="Copy ASIN to clipboard"
                          >
                            <Copy className="h-3 w-3 text-muted-foreground hover:text-primary" />
                          </button>
                          {copiedAsin === recommendation.asin && (
                            <span className="text-xs text-green-600 font-medium">Copied!</span>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="font-semibold text-foreground">Last 30 days</span>
                          <div>Units: <span className="font-medium">{recommendation.unitsRevenue.last30Days.units}</span></div>
                          <div>Revenue: <span className="font-medium">{recommendation.unitsRevenue.last30Days.revenue.toLocaleString()}</span></div>
                        </div>
                        <div>
                          <span className="font-semibold text-foreground">Last 7 days</span>
                          <div>Units: <span className="font-medium">{recommendation.unitsRevenue.last7Days.units}</span></div>
                          <div>Revenue: <span className="font-medium">{recommendation.unitsRevenue.last7Days.revenue.toLocaleString()}</span></div>
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-2 text-xs">
                        <div>
                          <span className="font-semibold text-foreground">Last 30 days</span>
                          <div>Units: <span className="font-medium">{recommendation.promotionSales.last30Days.units}</span></div>
                          <div>Revenue: <span className="font-medium">{recommendation.promotionSales.last30Days.revenue.toLocaleString()}</span></div>
                        </div>
                        <div>
                          <span className="font-semibold text-foreground">Last 7 days</span>
                          <div>Units: <span className="font-medium">{recommendation.promotionSales.last7Days.units}</span></div>
                          <div>Revenue: <span className="font-medium">{recommendation.promotionSales.last7Days.revenue.toLocaleString()}</span></div>
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-1 text-xs">
                        <div>Available: <span className="font-medium">{recommendation.inventoryStatus.available}</span></div>
                        <div>Inbound: <span className="font-medium">{recommendation.inventoryStatus.inbound}</span></div>
                        <div>Days of Supply: <span className="font-medium">{recommendation.inventoryStatus.daysOfSupply}</span></div>
                      </div>
                    </TableCell>
                    
                    <TableCell className="max-w-xs">
                      <p className="text-xs line-clamp-3">{recommendation.recommendation}</p>
                    </TableCell>
                    
                    <TableCell>
                      <Badge className={cn("text-xs", getPriorityColor(recommendation.priority.urgencyLevel))}>
                        {recommendation.priority.urgencyLevel}
                      </Badge>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onMarkAsImplemented(recommendation.id)}
                          className={cn(
                            "h-8 text-xs",
                            recommendation.isImplemented ? "text-green-600 hover:text-green-700" : ""
                          )}
                        >
                          {recommendation.isImplemented ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <Circle className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        
        {/* Pagination at bottom */}
        <CardContent className="pt-0">
          <Pagination
            total={totalItems || sortedData.length}
            current={currentPage}
            itemsPerPage={ITEMS_PER_PAGE}
            onPageChange={handlePageChange}
          />
        </CardContent>
      </Card>
    </div>
  );
}