import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SortableHeader } from "@/components/ui/sortable-header";
import { Eye, CheckCircle2, Circle, TrendingUp, Users, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSorting } from "@/hooks/useSorting";
import { CampaignRecommendation } from "@/types/recommendations";
import Pagination from '@/components/ui/pagination';

interface CampaignTableProps {
  data: CampaignRecommendation[];
  isLoading: boolean;
  onMarkAsImplemented: (id: string) => void;
  // Add pagination props
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
  itemsPerPage?: number;
  onPageChange?: (page: number) => void;
}

const ITEMS_PER_PAGE = 5;

export function CampaignTable({ 
  data, 
  isLoading, 
  onMarkAsImplemented,
  currentPage: externalCurrentPage = 1,
  totalPages: externalTotalPages,
  totalItems = 0,
  itemsPerPage = ITEMS_PER_PAGE,
  onPageChange
}: CampaignTableProps) {
  const [selectedRecommendation, setSelectedRecommendation] = useState<CampaignRecommendation | null>(null);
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

  const handleViewDetails = (recommendation: CampaignRecommendation) => {
    setSelectedRecommendation(recommendation);
    // Smooth scroll to the details section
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
          <CardTitle>Campaign Recommendations</CardTitle>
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
          <CardTitle>Campaign Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-4">
              <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No Campaign Recommendations Available</p>
              <p className="text-sm">Campaign recommendations will appear here when available.</p>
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
            <TrendingUp className="h-5 w-5" />
            Campaign Recommendations Summary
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
                    sortKey="campaigns" 
                    currentSortKey={sortConfig.key} 
                    sortDirection={sortConfig.direction} 
                    onSort={handleSort}
                  >
                    Campaign Details
                  </SortableHeader>
                  <SortableHeader 
                    sortKey="adspendRevenue" 
                    currentSortKey={sortConfig.key} 
                    sortDirection={sortConfig.direction} 
                    onSort={handleSort}
                  >
                    Ad Spend / Revenue
                    (last30Days)
                  </SortableHeader>
                  <SortableHeader 
                    sortKey="days7Metrics" 
                    currentSortKey={sortConfig.key} 
                    sortDirection={sortConfig.direction} 
                    onSort={handleSort}
                  >
                    Campaign Metrics
                    (last30Days)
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
                {paginatedData.map((recommendation) => (
                  <TableRow key={recommendation.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div className="space-y-1">
                        {/* SKU with Copy */}
                        <div className="flex items-center gap-2 group">
                          <div className="font-bold text-sm">{recommendation.sku}</div>
                          {recommendation.sku && (
                            <>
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
                            </>
                          )}
                        </div>

                        {/* ASIN with Copy */}
                        <div className="flex items-center gap-2 group">
                          <div className="text-xs text-muted-foreground">{recommendation.asin || 'N/A'}</div>
                          {recommendation.asin && (
                            <>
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
                            </>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-medium text-sm">{recommendation.campaigns.campaignName}</div>
                        <div className="text-xs text-muted-foreground">ID: {recommendation.campaigns.campaignId}</div>
                        <div className="text-xs text-muted-foreground">Ad Group: {recommendation.campaigns.adGroup}</div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-2 text-xs">
                        <div>
                          <div>Spend: <span className="font-medium">{recommendation.adspendRevenue.adspend.toLocaleString()}</span></div>
                          <div>Revenue: <span className="font-medium">{recommendation.adspendRevenue.adRevenue.toLocaleString()}</span></div>
                          <div>Units Sold Ad: <span className="font-medium">{recommendation.adspendRevenue.unitsSoldAd}</span></div>
                          <div>Overall Units: <span className="font-medium">{recommendation.adspendRevenue.overAllUnits}</span></div>
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-1 text-xs">
                        <div>ACOS: <span className="font-medium">{recommendation.days7Metrics.acos}%</span></div>
                        <div>TACOS: <span className="font-medium">{recommendation.days7Metrics.tacos}%</span></div>
                        <div>ROAS: <span className="font-medium">{recommendation.days7Metrics.roas}x</span></div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="space-y-1 text-xs">
                        <div>perDayVelocity: <span className="font-medium">{recommendation.inventoryStatus.velocity}</span></div>
                        <div>Available: <span className="font-medium">{recommendation.inventoryStatus.available}</span></div>
                        <div>Days of Supply: <span className="font-medium">{recommendation.inventoryStatus.daysOfSupply}</span></div>
                      </div>
                    </TableCell>
                    
                    <TableCell className="max-w-xs">
                      <p className="text-xs text-muted-foreground truncate">{recommendation.recommendation}</p>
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