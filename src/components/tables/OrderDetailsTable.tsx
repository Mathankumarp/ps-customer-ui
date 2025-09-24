import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";
import { SortableHeader } from "@/components/ui/sortable-header";

interface OrderRow {
  sku: string;
  unitsSold: {
    current: number;
    last: number;
    projected: number;
  };
  grossSale: {
    current: number;
    last: number;
    projected: number;
  };
  revenue: {
    current: number;
    last: number;
    projected: number;
  };
  orders: number;
  avgUnitPrice: number;
  roas: number;
  tacos: number;
  acos: number;
}

interface OrderDetailsTableProps {
  data: OrderRow[];
  title: string;
  sortConfig: { key: string; direction: 'asc' | 'desc' };
  onSort: (key: string) => void;
  currentPage?: number;
  itemsPerPage?: number;
}

export function OrderDetailsTable({ 
  data, 
  title, 
  sortConfig, 
  onSort, 
  currentPage = 1, 
  itemsPerPage = 10 
}: OrderDetailsTableProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Calculate pagination
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = data.slice(startIndex, endIndex);

  return (
    <div className="mb-6 md:mb-8">
      <div className="flex items-center gap-3 mb-4 md:mb-6">
        <div className="w-1 h-6 bg-gradient-to-b from-primary to-secondary rounded-full" />
        <h2 className="text-lg md:text-xl font-semibold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
          {title}
        </h2>
      </div>
      <Card className="bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-0 shadow-lg">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-muted/50 to-muted/30 backdrop-blur-sm">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-muted-foreground">
                    <SortableHeader
                      sortKey="sku"
                      currentSortKey={sortConfig.key}
                      sortDirection={sortConfig.direction}
                      onSort={onSort}
                    >
                      SKU
                    </SortableHeader>
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-muted-foreground">
                    Units Sold 
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-muted-foreground">
                    Gross Sale
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-muted-foreground">
                    Revenue
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-muted-foreground">
                    <SortableHeader
                      sortKey="orders"
                      currentSortKey={sortConfig.key}
                      sortDirection={sortConfig.direction}
                      onSort={onSort}
                    >
                      Orders
                    </SortableHeader>
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-muted-foreground">
                    <SortableHeader
                      sortKey="avgUnitPrice"
                      currentSortKey={sortConfig.key}
                      sortDirection={sortConfig.direction}
                      onSort={onSort}
                    >
                      Avg Unit Price
                    </SortableHeader>
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-muted-foreground">
                    <SortableHeader
                      sortKey="roas"
                      currentSortKey={sortConfig.key}
                      sortDirection={sortConfig.direction}
                      onSort={onSort}
                    >
                      ROAS
                    </SortableHeader>
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-muted-foreground">
                    <SortableHeader
                      sortKey="tacos"
                      currentSortKey={sortConfig.key}
                      sortDirection={sortConfig.direction}
                      onSort={onSort}
                    >
                      TACOS
                    </SortableHeader>
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-muted-foreground">
                    <SortableHeader
                      sortKey="acos"
                      currentSortKey={sortConfig.key}
                      sortDirection={sortConfig.direction}
                      onSort={onSort}
                    >
                      ACOS
                    </SortableHeader>
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((row, index) => (
                  <tr 
                    key={row.sku}
                    className={cn(
                      "hover:bg-muted/20 transition-colors border-b border-border/50",
                      index % 2 === 0 ? "bg-background/50" : "bg-muted/10"
                    )}
                  >
                    <td className="px-4 py-3 text-sm font-mono font-medium text-foreground">
                      {row.sku}
                    </td>
                    
                    {/* Units Sold with C/L/P - Vertical Format */}
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-center gap-1">
                        <div className="text-xs font-medium text-foreground">
                            C: {formatNumber(row.unitsSold.current)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          L: {formatNumber(row.unitsSold.last)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          P: {formatNumber(row.unitsSold.projected)}
                        </div>
                      </div>
                    </td>
                    
                    {/* Gross Sale with C/L/P - Vertical Format */}
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-center gap-1">
                        <div className="text-xs font-medium text-foreground">
                            C: {formatCurrency(row.grossSale.current)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          L: {formatCurrency(row.grossSale.last)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          P: {formatCurrency(row.grossSale.projected)}
                        </div>
                      </div>
                    </td>
                    
                    {/* Revenue with C/L/P - Vertical Format */}
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-center gap-1">
                        <div className="text-xs font-medium text-foreground">
                            C: {formatCurrency(row.revenue.current)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          L: {formatCurrency(row.revenue.last)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          P: {formatCurrency(row.revenue.projected)}
                        </div>
                      </div>
                    </td>
                    
                    {/* Orders */}
                    <td className="px-4 py-3 text-center">
                      <span className="text-sm font-medium text-foreground">
                        {formatNumber(row.orders)}
                      </span>
                    </td>
                    
                    {/* Avg Unit Price */}
                    <td className="px-4 py-3 text-center">
                      <span className="text-sm font-medium text-foreground">
                        {formatCurrency(row.avgUnitPrice)}
                      </span>
                    </td>
                    
                    {/* ROAS */}
                    <td className="px-4 py-3 text-center">
                      <Badge 
                        variant={row.roas >= 4 ? "default" : row.roas >= 2 ? "secondary" : "destructive"}
                        className="text-xs px-2 py-1"
                      >
                        {row.roas.toFixed(1)}x
                      </Badge>
                    </td>
                    
                    {/* TACOS */}
                    <td className="px-4 py-3 text-center">
                      <Badge 
                        variant={row.tacos <= 15 ? "default" : row.tacos <= 25 ? "secondary" : "destructive"}
                        className="text-xs px-2 py-1"
                      >
                        {formatPercentage(row.tacos)}
                      </Badge>
                    </td>
                    
                    {/* ACOS */}
                    <td className="px-4 py-3 text-center">
                      <Badge 
                        variant={row.acos <= 15 ? "default" : row.acos <= 25 ? "secondary" : "destructive"}
                        className="text-xs px-2 py-1"
                      >
                        {formatPercentage(row.acos)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {data.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}