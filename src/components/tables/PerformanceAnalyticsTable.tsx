import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";
import { SortableHeader } from "@/components/ui/sortable-header";

interface PerformanceRow {
  name: string;
  unitsSold: {
    current: number;
    last: number;
    projected: number;
  };
  revenue: {
    current: number;
    last: number;
    projected: number;
  };
  avgUnitPrice: number;
  orders: number;
}

interface PerformanceAnalyticsTableProps {
  data: PerformanceRow[];
  title: string;
  type: 'category' | 'subcategory' | 'class' | 'subclass';
  currentPage?: number;
  itemsPerPage?: number;
  sortConfig?: { key: string; direction: 'asc' | 'desc' };
  onSort?: (key: string) => void;
}

export function PerformanceAnalyticsTable({ 
  data, 
  title, 
  type, 
  currentPage = 1, 
  itemsPerPage = 10,
  sortConfig,
  onSort
}: PerformanceAnalyticsTableProps) {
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

  // Calculate trend percentage
  const calculateTrend = (current: number, last: number) => {
    if (last === 0) return 0;
    return ((current - last) / last) * 100;
  };

  // Render C/L/P with trend
  const renderCLPWithTrend = (current: number, last: number, projected: number, isCurrency: boolean = false) => {
    const trend = calculateTrend(current, last);
    const isPositive = trend > 0;
    const formattedCurrent = isCurrency ? current : formatNumber(current);
    const formattedLast = isCurrency ? last : formatNumber(last);
    const formattedProjected = isCurrency ? projected : formatNumber(projected);
    
    return (
      <div className="flex flex-col items-center gap-1">
        {/* C - Current */}
        <div className="text-xs font-medium text-foreground">
          C: {formattedCurrent}
        </div>
        {/* L - Last */}
        <div className="text-xs text-muted-foreground">
          L: {formattedLast}
        </div>
        {/* P - Projected */}
        <div className="text-xs text-muted-foreground">
          P: {formattedProjected}
        </div>
        {/* Trend */}
        <div className="flex items-center gap-1 text-xs">
          {isPositive ? (
            <TrendingUp className="h-3 w-3 text-green-500" />
          ) : (
            <TrendingDown className="h-3 w-3 text-red-500" />
          )}
          <span className={cn(
            "font-medium",
            isPositive ? "text-green-500" : "text-red-500"
          )}>
            {Math.abs(trend).toFixed(1)}%
          </span>
        </div>
      </div>
    );
  };

  const getColumnName = () => {
    switch (type) {
      case 'category': return 'Category';
      case 'subcategory': return 'Sub Category';
      case 'class': return 'Class';
      case 'subclass': return 'Sub Class';
      default: return 'Item';
    }
  };

  // Calculate pagination
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = data.slice(startIndex, endIndex);

  return (
    <Card className="bg-gradient-to-br from-card to-card/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="w-1 h-6 bg-gradient-to-b from-primary to-secondary rounded-full" />
          <CardTitle className="text-lg font-semibold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            {title}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/50">
                <th className="text-left py-3 px-2 text-sm font-semibold text-muted-foreground">
                  {sortConfig && onSort ? (
                    <SortableHeader
                      sortKey="name"
                      currentSortKey={sortConfig.key}
                      sortDirection={sortConfig.direction}
                      onSort={onSort}
                    >
                      {getColumnName()}
                    </SortableHeader>
                  ) : (
                    getColumnName()
                  )}
                </th>
                <th className="text-center py-3 px-2 text-sm font-semibold text-muted-foreground">
                  {sortConfig && onSort ? (
                    <SortableHeader
                      sortKey="unitsSold"
                      currentSortKey={sortConfig.key}
                      sortDirection={sortConfig.direction}
                      onSort={onSort}
                    >
                      Units Sold
                    </SortableHeader>
                  ) : (
                    "Units Sold"
                  )}
                </th>
                <th className="text-center py-3 px-2 text-sm font-semibold text-muted-foreground">
                  {sortConfig && onSort ? (
                    <SortableHeader
                      sortKey="revenue"
                      currentSortKey={sortConfig.key}
                      sortDirection={sortConfig.direction}
                      onSort={onSort}
                    >
                      Revenue
                    </SortableHeader>
                  ) : (
                    "Revenue"
                  )}
                </th>
                <th className="text-right py-3 px-2 text-sm font-semibold text-muted-foreground">
                  {sortConfig && onSort ? (
                    <SortableHeader
                      sortKey="avgUnitPrice"
                      currentSortKey={sortConfig.key}
                      sortDirection={sortConfig.direction}
                      onSort={onSort}
                    >
                      Avg Unit Price
                    </SortableHeader>
                  ) : (
                    "Avg Unit Price"
                  )}
                </th>
                <th className="text-center py-3 px-2 text-sm font-semibold text-muted-foreground">
                  {sortConfig && onSort ? (
                    <SortableHeader
                      sortKey="orders"
                      currentSortKey={sortConfig.key}
                      sortDirection={sortConfig.direction}
                      onSort={onSort}
                    >
                      Orders
                    </SortableHeader>
                  ) : (
                    "Orders"
                  )}
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((row, index) => (
                <tr key={index} className="border-b border-border/30 hover:bg-muted/20 transition-colors">
                  <td className="py-4 px-2">
                    <div className="font-medium text-foreground">
                      {row.name}
                    </div>
                  </td>
                  
                  {/* Units Sold with C/L/P */}
                  <td className="py-4 px-2">
                    {renderCLPWithTrend(row.unitsSold.current, row.unitsSold.last, row.unitsSold.projected, false)}
                  </td>
                  
                  {/* Revenue with C/L/P */}
                  <td className="py-4 px-2">
                    {renderCLPWithTrend(row.revenue.current, row.revenue.last, row.revenue.projected, true)}
                  </td>
                  
                  {/* Avg Unit Price */}
                  <td className="py-4 px-2 text-right">
                    <span className="font-medium text-foreground">
                      {formatNumber(row.avgUnitPrice)}
                    </span>
                  </td>
                  
                  {/* Orders */}
                  <td className="py-4 px-2 text-center">
                    <span className="font-medium text-foreground">
                      {formatNumber(row.orders)}
                    </span>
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
  );
}
