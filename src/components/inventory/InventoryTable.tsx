import { useState } from "react";
import { 
  ChevronUp, 
  ChevronDown, 
  Eye,
  CheckCircle,
  Circle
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

interface InventoryTableProps {
  data: InventoryRecommendation[];
  isLoading?: boolean;
  onMarkAsImplemented?: (itemId: string) => void;
}

export function InventoryTable({ 
  data = [], 
  isLoading = false, 
  onMarkAsImplemented 
}: InventoryTableProps) {
  const [viewDetailsId, setViewDetailsId] = useState<string | null>(null);
  
  const { sortedData, sortConfig, handleSort } = useSorting(data, 'date', 'desc');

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

  const handleViewDetails = (itemId: string) => {
    setViewDetailsId(itemId);
    
    // Scroll to details section smoothly
    setTimeout(() => {
      const detailsElement = document.getElementById(`details-${itemId}`);
      if (detailsElement) {
        detailsElement.scrollIntoView({ 
          behavior: 'smooth',
          block: 'center'
        });
      }
    }, 100);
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

  const getActionTypeColor = (actionType: string) => {
    switch (actionType.toLowerCase()) {
      case 'restock':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 'reduce':
        return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300';
      case 'monitor':
        return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
      case 'discontinue':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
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
            <h3 className="text-lg font-medium mb-2">No recommendations found</h3>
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
          <div className="overflow-hidden">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card border-b">
                <TableRow className="hover:bg-transparent">
                  <TableHead 
                    className="cursor-pointer select-none min-w-[200px]"
                    onClick={() => handleSort('date')}
                  >
                    <div className="flex items-center gap-1">
                      Date
                      {getSortIcon('date')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer select-none min-w-[280px]"
                    onClick={() => handleSort('sku')}
                  >
                    <div className="flex items-center gap-1">
                      SKU / Product
                      {getSortIcon('sku')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer select-none"
                    onClick={() => handleSort('category')}
                  >
                    <div className="flex items-center gap-1">
                      Category
                      {getSortIcon('category')}
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer select-none"
                    onClick={() => handleSort('actionType')}
                  >
                    <div className="flex items-center gap-1">
                      Action Type
                      {getSortIcon('actionType')}
                    </div>
                  </TableHead>
                  <TableHead className="min-w-[300px]">Description</TableHead>
                  <TableHead className="min-w-[120px]">Last 7 Days</TableHead>
                  <TableHead className="min-w-[120px]">Inventory Status</TableHead>
                  <TableHead className="min-w-[100px]">Aged Stock</TableHead>
                  <TableHead 
                    className="cursor-pointer select-none"
                    onClick={() => handleSort('priority')}
                  >
                    <div className="flex items-center gap-1">
                      Priority
                      {getSortIcon('priority')}
                    </div>
                  </TableHead>
                  <TableHead className="min-w-[120px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedData.map((item) => (
                  <TableRow 
                    key={item.id}
                    className="hover:bg-muted/50"
                  >
                    <TableCell className="font-medium">
                      {new Date(item.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="font-bold text-sm">{item.sku}</div>
                        <div className="text-xs text-muted-foreground">{item.asin}</div>
                        <div className="text-xs text-foreground leading-tight max-w-[250px]">
                          {item.productName}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn("text-xs", getActionTypeColor(item.actionType))}>
                        {item.actionType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm leading-relaxed max-w-[280px]">
                        {item.description.length > 120 
                          ? `${item.description.substring(0, 120)}...` 
                          : item.description
                        }
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-xs">
                        <div><strong>{item.last7Days.units}</strong> units</div>
                        <div className="text-muted-foreground">${item.last7Days.revenue}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-xs">
                        <div><strong>{item.inventoryStatus.current}</strong> current</div>
                        <div>{item.inventoryStatus.available} available</div>
                        <div className="text-muted-foreground">{item.inventoryStatus.inbound} inbound</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-xs">
                        <div><strong>{item.agedStock.days}</strong> days</div>
                        <div className="text-muted-foreground">{item.agedStock.percentage}%</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn("text-xs", getPriorityColor(item.priority))}>
                        {item.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleViewDetails(item.id)}
                          className="h-8 text-xs"
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View Details
                        </Button>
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
        </CardContent>
      </Card>

      {/* Details Section */}
      {viewDetailsId && (
        <Card id={`details-${viewDetailsId}`} className="border-primary/20">
          <CardContent className="p-6">
            {(() => {
              const item = sortedData.find(r => r.id === viewDetailsId);
              if (!item) return null;

              return (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">Recommendation Details</h3>
                      <p className="text-sm text-muted-foreground">
                        {item.sku} - {item.productName}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setViewDetailsId(null)}
                    >
                      Close
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-3">
                      <h4 className="font-medium text-sm">Product Information</h4>
                      <div className="space-y-2 text-sm">
                        <div><strong>SKU:</strong> {item.sku}</div>
                        <div><strong>ASIN:</strong> {item.asin}</div>
                        <div><strong>Product:</strong> {item.productName}</div>
                        <div><strong>Category:</strong> {item.category}</div>
                        <div>
                          <strong>Status:</strong> 
                          <Badge 
                            className={cn("ml-2 text-xs", item.isImplemented ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" : "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300")}
                          >
                            {item.isImplemented ? "Implemented" : "Pending"}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-medium text-sm">Performance Metrics</h4>
                      <div className="space-y-2 text-sm">
                        <div><strong>Last 7 Days Units:</strong> {item.last7Days.units}</div>
                        <div><strong>Last 7 Days Revenue:</strong> ${item.last7Days.revenue}</div>
                        <div><strong>Current Inventory:</strong> {item.inventoryStatus.current}</div>
                        <div><strong>Available:</strong> {item.inventoryStatus.available}</div>
                        <div><strong>Inbound:</strong> {item.inventoryStatus.inbound}</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-medium text-sm">Campaign Information</h4>
                      <div className="space-y-2 text-sm">
                        {item.campaignId ? (
                          <>
                            <div><strong>Campaign ID:</strong> {item.campaignId}</div>
                            <div><strong>Campaign Name:</strong> {item.campaignName}</div>
                          </>
                        ) : (
                          <div className="text-muted-foreground">No campaign associated</div>
                        )}
                        <div><strong>Aged Stock:</strong> {item.agedStock.days} days ({item.agedStock.percentage}%)</div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-medium text-sm">Full Description</h4>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      )}
    </div>
  );
}