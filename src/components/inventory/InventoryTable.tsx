import { useState } from "react";
import { 
  ChevronUp, 
  ChevronDown, 
  Eye,
  CheckCircle,
  Circle,
  Copy
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useSorting } from "@/hooks/useSorting";
import { InventoryRecommendation } from "@/types/inventory";
import { cn } from "@/lib/utils";
import Pagination from '@/components/ui/pagination';

interface InventoryTableProps {
  data: InventoryRecommendation[];
  isLoading?: boolean;
  onMarkAsImplemented?: (itemId: string) => void;
  // Add pagination props
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
  itemsPerPage?: number;
  onPageChange?: (page: number) => void;
}

const ITEMS_PER_PAGE = 10;

export function InventoryTable({ 
  data = [], 
  isLoading = false, 
  onMarkAsImplemented,
  currentPage: externalCurrentPage = 1,
  totalPages: externalTotalPages,
  totalItems = 0,
  itemsPerPage = ITEMS_PER_PAGE,
  onPageChange
}: InventoryTableProps) {
  
  const [copiedSku, setCopiedSku] = useState<string | null>(null);
  const [copiedAsin, setCopiedAsin] = useState<string | null>(null);
  const { sortedData, sortConfig, handleSort } = useSorting(data, 'date', 'desc');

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

  const getSortIcon = (column: string) => {
    if (sortConfig.key !== column) {
      return <ChevronUp className="h-3 w-3 text-muted-foreground" />;
    }
    return sortConfig.direction === 'asc' ? (
      <ChevronUp className="h-3 w-3" />
    ) : (
      <ChevronDown className="h-3 w-3" />
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-20" />
            </div>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-12 w-full" />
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
        <CardContent className="p-12 text-center">
          <div className="text-muted-foreground">
            <Eye className="mx-auto h-12 w-12 mb-4" />
            <h3 className="text-lg font-medium mb-2">No recommendations found for inventory</h3>
            <p>No inventory recommendations match your current filters.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-0">
          {/* Pagination at top */}
          <div className="p-4 border-b">
            <Pagination
              total={totalItems || sortedData.length}
              current={currentPage}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={handlePageChange}
            />
          </div>
          
          <div className="overflow-hidden">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card border-b">
                <TableRow className="hover:bg-transparent">
                  <TableHead 
                    className="cursor-pointer px-2"
                    onClick={() => handleSort('sku')}
                  >
                    <div className="flex items-center gap-1">
                      SKU / ASIN
                      {getSortIcon('sku')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="min-w-[120px] cursor-pointer px-2"
                    onClick={() => handleSort('velocityUnits.last30Days.units')}
                  >
                    <div className="flex items-center gap-1">
                      Velocity Units
                      {getSortIcon('velocityUnits.last30Days.units')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="min-w-[120px] cursor-pointer px-2"
                    onClick={() => handleSort('inventoryStatus.available')}
                  >
                    <div className="flex items-center gap-1">
                      Inventory Status
                      {getSortIcon('inventoryStatus.available')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="min-w-[100px] cursor-pointer px-2 text-center"
                    onClick={() => handleSort('inventoryRecommendaton.min')}
                  >
                    <div className="flex items-center justify-center gap-1">
                      Recommendation
                      {getSortIcon('inventoryRecommendaton.min')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="min-w-[200px] cursor-pointer px-2"
                    onClick={() => handleSort('description')}
                  >
                    <div className="flex items-center gap-1">
                      Description
                      {getSortIcon('description')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer select-none px-2 text-center"
                    onClick={() => handleSort('priority.urgencyLevel')}
                  >
                    <div className="flex items-center justify-center gap-1">
                      Priority
                      {getSortIcon('priority.urgencyLevel')}
                    </div>
                  </TableHead>
                  <TableHead className="min-w-[120px] px-2 text-center">Mark as Implement</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedData.map((item) => (
                  <TableRow 
                    key={item.id}
                    className="hover:bg-muted/50"
                  >
                    <TableCell className="px-2">
                      <div className="space-y-1">
                        {/* SKU with Copy */}
                        <div className="flex items-center gap-2 group">
                          <div className="font-bold text-sm">{item.sku}</div>
                          <button
                            onClick={() => handleSkuCopy(item.sku)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-muted rounded"
                            title="Copy SKU to clipboard"
                          >
                            <Copy className="h-3 w-3 text-muted-foreground hover:text-primary" />
                          </button>
                          {copiedSku === item.sku && (
                            <span className="text-xs text-green-600 font-medium">Copied!</span>
                          )}
                        </div>

                        {/* ASIN with Copy */}
                        {item.asin && (
                          <div className="flex items-center gap-2 group">
                            <div className="text-xs text-muted-foreground">{item.asin}</div>
                            <button
                              onClick={() => handleAsinCopy(item.asin)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-muted rounded"
                              title="Copy ASIN to clipboard"
                            >
                              <Copy className="h-3 w-3 text-muted-foreground hover:text-primary" />
                            </button>
                            {copiedAsin === item.asin && (
                              <span className="text-xs text-green-600 font-medium">Copied!</span>
                            )}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="px-2">
                      <div className="space-y-2 text-xs">
                        <div>
                          <div className="font-medium">last30 days</div>
                          <div>units: {item.velocityUnits.last30Days.units}</div>
                          <div>sales velocity: {item.velocityUnits.last30Days.salesVelocity}</div>
                        </div>
                        <div>
                          <div className="font-medium">last7 days</div>
                          <div>units: {item.velocityUnits.last7Days.units}</div>
                          <div>sales velocity: {item.velocityUnits.last7Days.salesVelocity}</div>
                        </div>
                        <div>
                          <div className="font-medium">last1 day</div>
                          <div>units: {item.velocityUnits.last1Days.units}</div>
                          <div>sales velocity: {item.velocityUnits.last1Days.salesVelocity}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-2">
                      <div className="space-y-1 text-xs">
                        <div>available:{item.inventoryStatus.available}</div>
                        <div>inbound:{item.inventoryStatus.inbound}</div>
                        <div>to ship:{item.inventoryStatus.toShip}</div>
                        <div>days of supply:{item.inventoryStatus.daysOfSupply}</div>
                      </div>
                    </TableCell>
                    <TableCell className="px-2 text-center">
                      <div className="space-y-1 text-xs">
                        <div><strong>Min:</strong> {item.inventoryRecommendaton.min}</div>
                        <div><strong>Max:</strong> {item.inventoryRecommendaton.max}</div>
                      </div>
                    </TableCell>
                    <TableCell className="px-2">
                      <div className="text-sm leading-relaxed max-w-[200px]">
                        {item.description.length > 120 
                          ? `${item.description.substring(0, 120)}...` 
                          : item.description
                        }
                      </div>
                    </TableCell>
                    <TableCell className="px-2 text-center">
                      <Badge className={cn("text-xs", getPriorityColor(item.priority.urgencyLevel))}>
                        {item.priority.urgencyLevel}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-2 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onMarkAsImplemented?.(item.id)}
                          className={cn(
                            "h-8 text-xs",
                            item.isImplemented ? "text-green-600 hover:text-green-700" : ""
                          )}
                        >
                          {item.isImplemented ? (
                            <CheckCircle className="h-3 w-3" />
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
          
          {/* Pagination at bottom */}
          <div className="p-4 border-t">
            <Pagination
              total={totalItems || sortedData.length}
              current={currentPage}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={handlePageChange}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}