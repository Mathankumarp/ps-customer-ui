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

const ITEMS_PER_PAGE = 10;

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

  // Group recommendations by SKU
  const groupedBySku = sortedData.reduce((acc, recommendation) => {
    const sku = recommendation.sku;
    if (!acc[sku]) {
      acc[sku] = [];
    }
    acc[sku].push(recommendation);
    return acc;
  }, {} as Record<string, CampaignRecommendation[]>);

  // Convert grouped data to array for pagination
  const groupedArray = Object.entries(groupedBySku);

  // Calculate total items for pagination display (total recommendations, not SKU groups)
  const totalRecommendations = sortedData.length;
  
  // Use external pagination if provided, otherwise use internal pagination
  const currentPage = externalCurrentPage || 1;
  const totalPages = externalTotalPages || Math.ceil(totalRecommendations / ITEMS_PER_PAGE);
  
  // Calculate pagination on grouped data - but we need to show ITEMS_PER_PAGE recommendations
  // So we need to calculate how many SKU groups to show to get approximately ITEMS_PER_PAGE recommendations
  let startIndex = 0;
  let endIndex = groupedArray.length;
  let recommendationsCount = 0;
  
  // Find the start index for the current page
  for (let i = 0; i < groupedArray.length; i++) {
    if (recommendationsCount >= (currentPage - 1) * ITEMS_PER_PAGE) {
      startIndex = i;
      break;
    }
    recommendationsCount += groupedArray[i][1].length;
  }
  
  // Find the end index for the current page
  recommendationsCount = 0;
  for (let i = 0; i < groupedArray.length; i++) {
    recommendationsCount += groupedArray[i][1].length;
    if (recommendationsCount >= currentPage * ITEMS_PER_PAGE) {
      endIndex = i + 1;
      break;
    }
  }
  
  const paginatedData = groupedArray.slice(startIndex, endIndex);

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
            total={totalItems || totalRecommendations}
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
                {paginatedData.map(([sku, recommendations]) => {
                  const firstRec = recommendations[0];
                  return (
                    <>
                      {recommendations.map((rec, idx) => (
                        <TableRow key={rec.id} className="hover:bg-muted/50">
                          {/* Product Info - Shows only on first campaign row with rowSpan */}
                          <TableCell 
                            className="align-top"
                            rowSpan={idx === 0 ? recommendations.length : undefined}
                          >
                            {idx === 0 && (
                              <div className="space-y-1">
                                {/* SKU with Copy */}
                                <div className="flex items-center gap-2 group">
                                  <div className="font-bold text-sm">{sku}</div>
                                  <button
                                    onClick={() => handleSkuCopy(sku)}
                                    className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-muted rounded"
                                    title="Copy SKU to clipboard"
                                  >
                                    <Copy className="h-3 w-3 text-muted-foreground hover:text-primary" />
                                  </button>
                                  {copiedSku === sku && (
                                    <span className="text-xs text-green-600 font-medium">Copied!</span>
                                  )}
                                </div>

                                {/* ASIN with Copy */}
                                <div className="flex items-center gap-2 group">
                                  <div className="text-xs text-muted-foreground">{firstRec.asin || ''}</div>
                                  {firstRec.asin && (
                                    <>
                                      <button
                                        onClick={() => handleAsinCopy(firstRec.asin)}
                                        className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-muted rounded"
                                        title="Copy ASIN to clipboard"
                                      >
                                        <Copy className="h-3 w-3 text-muted-foreground hover:text-primary" />
                                      </button>
                                      {copiedAsin === firstRec.asin && (
                                        <span className="text-xs text-green-600 font-medium">Copied!</span>
                                      )}
                                    </>
                                  )}
                                </div>
                              </div>
                            )}
                          </TableCell>
                          
                          {/* Campaign Details - One row per campaign */}
                          <TableCell className="align-top">
                            <div className="space-y-1">
                              <div className="font-medium text-sm">{rec.campaigns.campaignName}</div>
                              <div className="text-xs text-muted-foreground">ID: {rec.campaigns.campaignId}</div>
                              <div className="text-xs text-muted-foreground">Ad Group: {rec.campaigns.adGroup}</div>
                            </div>
                          </TableCell>
                          
                          {/* Ad Spend/Revenue - One row per campaign */}
                          <TableCell className="align-top">
                            <div className="space-y-0.5 text-xs">
                              <div>Spend: <span className="font-medium">{rec.adspendRevenue.adspend.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
                              <div>Revenue: <span className="font-medium">{rec.adspendRevenue.adRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
                              <div>Units Sold Ad: <span className="font-medium">{rec.adspendRevenue.unitsSoldAd}</span></div>
                              <div>Overall Units: <span className="font-medium">{rec.adspendRevenue.overAllUnits}</span></div>
                            </div>
                          </TableCell>
                          
                          {/* Campaign Metrics - One row per campaign */}
                          <TableCell className="align-top">
                            <div className="space-y-0.5 text-xs">
                              <div>ACOS: <span className="font-medium">{rec.days7Metrics.acos}%</span></div>
                              <div>TACOS: <span className="font-medium">{rec.days7Metrics.tacos}%</span></div>
                              <div>ROAS: <span className="font-medium">{rec.days7Metrics.roas}x</span></div>
                            </div>
                          </TableCell>
                          
                          {/* Inventory Status - Shows only on first campaign row with rowSpan */}
                          <TableCell 
                            className="align-top"
                            rowSpan={idx === 0 ? recommendations.length : undefined}
                          >
                            {idx === 0 && (
                              <div className="space-y-0.5 text-xs">
                                <div>perDayVelocity: <span className="font-medium">{firstRec.inventoryStatus.velocity}</span></div>
                                <div>Available: <span className="font-medium">{firstRec.inventoryStatus.available}</span></div>
                                <div>Days of Supply: <span className="font-medium">{firstRec.inventoryStatus.daysOfSupply}</span></div>
                              </div>
                            )}
                          </TableCell>
                          
                          {/* Recommendation - Shows only on first campaign row with rowSpan */}
                          <TableCell 
                            className="max-w-md align-top"
                            rowSpan={idx === 0 ? recommendations.length : undefined}
                          >
                            {idx === 0 && (
                              <p className="text-xs text-muted-foreground leading-relaxed">
                                {firstRec.recommendation}
                              </p>
                            )}
                          </TableCell>
                          
                          {/* Priority - Shows only on first campaign row with rowSpan */}
                          <TableCell 
                            className="align-top"
                            rowSpan={idx === 0 ? recommendations.length : undefined}
                          >
                            {idx === 0 && (
                              <Badge className={cn("text-xs", getPriorityColor(firstRec.priority.urgencyLevel))}>
                                {firstRec.priority.urgencyLevel}
                              </Badge>
                            )}
                          </TableCell>
                          
                          {/* Actions - Shows only on first campaign row with rowSpan */}
                          <TableCell 
                            className="align-top"
                            rowSpan={idx === 0 ? recommendations.length : undefined}
                          >
                            {idx === 0 && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onMarkAsImplemented(firstRec.id)}
                                className={cn(
                                  "h-8 text-xs",
                                  firstRec.isImplemented ? "text-green-600 hover:text-green-700" : ""
                                )}
                              >
                                {firstRec.isImplemented ? (
                                  <CheckCircle2 className="h-3 w-3" />
                                ) : (
                                  <Circle className="h-3 w-3" />
                                )}
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        
        {/* Pagination at bottom */}
        <CardContent className="pt-0">
          <Pagination
            total={totalItems || totalRecommendations}
            current={currentPage}
            itemsPerPage={ITEMS_PER_PAGE}
            onPageChange={handlePageChange}
          />
        </CardContent>
      </Card>
    </div>
  );
}