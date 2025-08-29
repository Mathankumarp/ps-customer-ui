import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, ChevronLeft, ChevronRight, TrendingUp, TrendingDown, ArrowUpDown, ArrowUp, ArrowDown, ChevronsLeft, ChevronsRight, X, Copy, Package } from "lucide-react";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { cn, getBadgeVariant, getColorByTACOS } from "@/lib/utils";
import { SKUPerformanceData, CategoryPerformanceData } from "@/types/skuPerformance";
import { EnhancedPerformanceData } from "@/lib/enhancedMockData";

interface EnhancedPerformanceTableProps {
  data: SKUPerformanceData[] | CategoryPerformanceData[] | EnhancedPerformanceData[];
  type: 'sku' | 'category' | 'subcategory' | 'class' | 'subclass';
  title: string;
  showDateFilter?: boolean;
  total?: number;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  onSkuClick?: (sku: string) => void;
  onClearSkuSearch?: () => void;
  isSkuSearchActive?: boolean;
}

const ITEMS_PER_PAGE = 10;

const weekRanges = [
  { label: "Jul 01 - Jul 07", value: "jul01-jul07" },
  { label: "Jul 08 - Jul 14", value: "jul08-jul14" },
  { label: "Jul 15 - Jul 21", value: "jul15-jul21" },
  { label: "Jul 22 - Jul 31", value: "jul22-jul31" },
];

const dayRanges = [
  { label: "Jul 01", value: "jul01" },
  { label: "Jul 02", value: "jul02" },
  { label: "Jul 03", value: "jul03" },
  { label: "Jul 04", value: "jul04" },
  { label: "Jul 05", value: "jul05" },
  { label: "Jul 06", value: "jul06" },
  { label: "Jul 07", value: "jul07" },
];

const sortOptions = [
  { label: "SKU (A-Z)", value: "sku-asc" },
  { label: "SKU (Z-A)", value: "sku-desc" },
  { label: "Revenue (High to Low)", value: "revenue-desc" },
  { label: "Revenue (Low to High)", value: "revenue-asc" },
  { label: "Units Sold (High to Low)", value: "units-desc" },
  { label: "Units Sold (Low to High)", value: "units-asc" },
  { label: "ROAS (High to Low)", value: "roas-desc" },
  { label: "ROAS (Low to High)", value: "roas-asc" },
  { label: "TACOS (Low to High)", value: "tacos-asc" },
  { label: "TACOS (High to Low)", value: "tacos-desc" },
];

export function EnhancedPerformanceTable({ 
  data, 
  type, 
  title, 
  showDateFilter = false, 
  total, 
  currentPage: externalCurrentPage, 
  totalPages: externalTotalPages, 
  onPageChange,
  onSkuClick,
  onClearSkuSearch,
  isSkuSearchActive = false
}: EnhancedPerformanceTableProps) {
  const [currentPage, setCurrentPage] = useState(externalCurrentPage || 1);
  const [dateRange, setDateRange] = useState<'Month' | 'Week' | 'Day'>('Month');
  const [selectedDateRange, setSelectedDateRange] = useState("jul22-jul31");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [sortBy, setSortBy] = useState("revenue-desc");
  const [sortField, setSortField] = useState<string>("revenue");
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [lastClickTime, setLastClickTime] = useState<number>(0);
  const [copiedSku, setCopiedSku] = useState<string | null>(null);

  // Handle date range change without auto-movement
  const handleDateRangeChange = (newRange: 'Month' | 'Week' | 'Day') => {
    setDateRange(newRange);
    // Reset to appropriate default based on range type
    if (newRange === 'Week') {
      setSelectedDateRange("jul22-jul31");
    } else if (newRange === 'Day') {
      setSelectedDateRange("jul07");
    }
  };

  // Handle column sorting
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Handle SKU double click for search
  const handleSkuDoubleClick = (sku: string) => {
    if (onSkuClick) {
      onSkuClick(sku);
    }
  };

  // Handle SKU single click (for double click detection)
  const handleSkuClick = (sku: string) => {
    const currentTime = new Date().getTime();
    const timeDiff = currentTime - lastClickTime;
    
    if (timeDiff < 300) { // Double click detected (within 300ms)
      handleSkuDoubleClick(sku);
      setLastClickTime(0); // Reset for next double click
    } else {
      setLastClickTime(currentTime);
    }
  };

  // Handle SKU copy
  const handleSkuCopy = async (sku: string) => {
    try {
      await navigator.clipboard.writeText(sku);
      setCopiedSku(sku);
      
      // Reset copied state after 2 seconds
      setTimeout(() => {
        setCopiedSku(null);
      }, 2000);
    } catch (err) {
      console.error('Failed to copy SKU:', err);
    }
  };

  // Sort data based on column and direction
  const sortedData = [...data].sort((a, b) => {
    let aValue, bValue;
    
    switch (sortField) {
      case "sku":
        aValue = (a as SKUPerformanceData).sku || '';
        bValue = (b as SKUPerformanceData).sku || '';
        return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      case "category":
        aValue = a.category || '';
        bValue = b.category || '';
        return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      case "subCategory":
        aValue = a.subCategory || '';
        bValue = b.subCategory || '';
        return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      case "class":
        aValue = a.class || '';
        bValue = b.class || '';
        return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      case "subClass":
        aValue = (a as any).subClass || a.class || '';
        bValue = (b as any).subClass || b.class || '';
        return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      case "unitsSold":
        aValue = a.unitsSold.current;
        bValue = b.unitsSold.current;
        break;
      case "salesVelocity":
        aValue = parseFloat(a.salesVelocity || "0");
        bValue = parseFloat(b.salesVelocity || "0");
        break;
      case "revenue":
        aValue = a.revenue.current;
        bValue = b.revenue.current;
        break;
      case "adSpend":
        aValue = a.adSpend.current;
        bValue = b.adSpend.current;
        break;
      case "roas":
        aValue = a.roas.current;
        bValue = b.roas.current;
        break;
      case "acos":
        aValue = a.acos?.current || 0;
        bValue = b.acos?.current || 0;
        break;
      case "tacos":
        aValue = a.tacos.current;
        bValue = b.tacos.current;
        break;
      case "stock":
        aValue = parseInt(String(a.stock || "0"));
        bValue = parseInt(String(b.stock || "0"));
        break;
      default:
        return 0;
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }
    return 0;
  });

  // Use external pagination if provided, otherwise use local pagination
  const totalPages = externalTotalPages || Math.ceil(sortedData.length / ITEMS_PER_PAGE);
  const startIndex = externalCurrentPage ? 0 : (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = externalCurrentPage ? sortedData.length : startIndex + ITEMS_PER_PAGE;
  const currentData = externalCurrentPage ? sortedData : sortedData.slice(startIndex, endIndex);

  // Handle page change
  const handlePageChange = (page: number) => {
    if (onPageChange) {
      onPageChange(page);
    } else {
      setCurrentPage(page);
    }
  };

  const formatCurrency = (
    value: number | { value: number; currency: string }
  ): string => {
    if (
      typeof value === "object" &&
      value !== null &&
      "value" in value &&
      "currency" in value
    ) {
      const num = value.value;
      const symbol = value.currency;
      if (num === 0) return `${symbol}0.00`;
      return `${symbol}${num.toFixed(2)}`;
    }

    if (typeof value === "number") {
      if (value === 0) return "₹0.00";
      return `₹${value.toFixed(2)}`;
    }

    return "-";
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  const renderTrendCell = (
    data: { current: number; last: number; projected?: number; trend?: number },
    formatter: (val: number) => string
  ) => (
    <div className="space-y-1 text-xs">
      <div className="grid grid-cols-3 gap-1">
        <span className="text-muted-foreground">C:</span>
        <span className="col-span-2 font-medium">{formatter(data.current)}</span>
      </div>
      <div className="grid grid-cols-3 gap-1">
        <span className="text-muted-foreground">L:</span>
        <span className="col-span-2">{formatter(data.last)}</span>
      </div>

      {(data.projected !== undefined && data.projected !== null) && (
        <div className="grid grid-cols-3 gap-1">
          <span className="text-muted-foreground">P:</span>
          <span className="col-span-2">{formatter(data.projected)}</span>
        </div>
      )}

      {data.trend !== undefined && (
        <div className="flex items-center gap-1">
          {data.trend > 0 ? (
            <TrendingUp className="h-3 w-3 text-green-500" />
          ) : (
            <TrendingDown className="h-3 w-3 text-red-500" />
          )}
          <span
            className={cn(
              "text-xs font-medium",
              data.trend > 0 ? "text-green-500" : "text-red-500"
            )}
          >
            {data.trend > 0 ? "+" : ""}
            {data.trend.toFixed(1)}%
          </span>
        </div>
      )}
    </div>
  );


  // Render sortable column header
  const renderSortableHeader = (label: string, field: string, className?: string) => (
    <TableHead 
      className={cn(
        "cursor-pointer hover:bg-primary/10 transition-colors select-none font-bold text-foreground bg-muted/50 border-b-2 border-border",
        className
      )}
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-1 py-2">
        <span className="font-semibold">{label}</span>
        {sortField === field ? (
          sortDirection === 'asc' ? (
            <ArrowUp className="h-3 w-3 text-primary" />
          ) : (
            <ArrowDown className="h-3 w-3 text-primary" />
          )
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-50" />
        )}
      </div>
    </TableHead>
  );

  return (
    <Card className="group relative overflow-hidden bg-gradient-to-br from-card to-card/80 border border-border/20 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.1),0_1px_3px_0_rgba(0,0,0,0.1)] hover:shadow-[0_8px_25px_-3px_rgba(0,0,0,0.15),0_4px_20px_-2px_rgba(0,0,0,0.1)] transition-all duration-300">
      <CardHeader className="pb-4 relative">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-border/30 to-border/10 rounded-t-lg"></div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-gradient-to-b from-profit-blue to-profit-purple rounded-full" />
            <CardTitle className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              {title}
            </CardTitle>
          </div>
          <div className="flex items-center gap-4">
            {/* Clear SKU Search Button - only show when SKU search is active */}
            {type === 'sku' && isSkuSearchActive && onClearSkuSearch && (
              <Button
                variant="outline"
                size="sm"
                onClick={onClearSkuSearch}
                className="h-8 px-3 text-xs bg-profit-yellow text-[#1A2B3C] hover:bg-profit-yellow/90 border-none shadow-md"
              >
                <X className="h-3 w-3 mr-1" />
                Clear SKU Search
              </Button>
            )}
          </div>
        </div>
        <div className="text-sm text-muted-foreground">
          Showing {startIndex + 1}-{Math.min(endIndex, sortedData.length)} of {total || sortedData.length} items (Page {externalCurrentPage || currentPage} of {totalPages})
        </div>
      </CardHeader>

      <CardContent>
        <div className="rounded-md border overflow-x-auto">
          {currentData.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-muted-foreground mb-2">No {type.toUpperCase()} Data Available</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                No {type} data found for the currently applied filters.
              </p>
              <p className="text-xs text-muted-foreground">
                Try adjusting your search criteria or filters to see results.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  {type === 'sku' && renderSortableHeader("SKU", "sku", "w-32")}
                  {type === 'sku' && renderSortableHeader("Category", "category", "w-24")}
                  {type === 'sku' && renderSortableHeader("Sub Category", "subCategory", "w-32")}
                  {type === 'sku' && renderSortableHeader("Class", "class", "w-24")}
                  {type === 'category' && renderSortableHeader("Category", "category", "w-32")}
                  {type === 'subcategory' && renderSortableHeader("Sub Category", "subCategory", "w-32")}
                  {type === 'class' && renderSortableHeader("Class", "class", "w-24")}
                  {type === 'subclass' && renderSortableHeader("Sub Class", "subClass", "w-24")}
                  {renderSortableHeader("Units Sold", "unitsSold", "w-24")}
                  {renderSortableHeader("Sales Velocity (Units/Day)", "salesVelocity", "w-32")}
                  {renderSortableHeader("Revenue", "revenue", "w-24")}
                  {renderSortableHeader("Ad Spend", "adSpend", "w-24")}
                  {renderSortableHeader("ROAS", "roas", "w-20")}
                  {renderSortableHeader("ACOS", "acos", "w-20")}
                  {renderSortableHeader("TACOS", "tacos", "w-20")}
                  <TableHead className="w-20 font-bold text-foreground bg-muted/50 border-b-2 border-border py-3">
                    <span className="font-semibold">Issues</span>
                  </TableHead>
                  {renderSortableHeader("Stock", "stock", "w-20")}
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentData.map((item, index) => (
                  <TableRow key={index}>
                    {type === 'sku' && (
                      <TableCell className="font-medium">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 group">
                            <span 
                              className="font-bold cursor-pointer hover:text-primary transition-colors select-none"
                              onClick={() => handleSkuClick((item as SKUPerformanceData).sku)}
                              title="Double click to search for this SKU"
                            >
                              {(item as SKUPerformanceData).sku}
                            </span>
                            <button
                              onClick={() => handleSkuCopy((item as SKUPerformanceData).sku)}
                              className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-muted rounded"
                              title="Copy SKU to clipboard"
                            >
                              <Copy className="h-3 w-3 text-muted-foreground hover:text-primary" />
                            </button>
                            {copiedSku === (item as SKUPerformanceData).sku && (
                              <span className="text-xs text-green-600 font-medium">Copied!</span>
                            )}
                          </div>
                          {item.badge && (
                            <Badge 
                              variant={undefined}
                              className={`text-xs w-fit ${getBadgeVariant(item.badgeColor || getColorByTACOS(item.tacos.current))}`}
                              style={{
                                backgroundColor: item.badgeColor === 'orange' ? 'hsl(25, 95%, 53%, 0.2)' : 
                                              item.badgeColor === 'blue' ? 'hsl(207, 45%, 25%, 0.2)' :
                                              item.badgeColor === 'green' ? 'hsl(142, 76%, 36%, 0.2)' :
                                              item.badgeColor === 'red' ? 'hsl(0, 84%, 60%, 0.2)' :
                                              item.badgeColor === 'gray' ? 'hsl(215, 16%, 47%, 0.2)' : undefined,
                                color: item.badgeColor === 'orange' ? 'hsl(25, 95%, 53%)' : 
                                      item.badgeColor === 'blue' ? 'hsl(207, 45%, 25%)' :
                                      item.badgeColor === 'green' ? 'hsl(142, 76%, 36%)' :
                                      item.badgeColor === 'red' ? 'hsl(0, 84%, 60%)' :
                                      item.badgeColor === 'gray' ? 'hsl(215, 16%, 47%)' : undefined,
                                borderColor: item.badgeColor === 'orange' ? 'hsl(25, 95%, 53%, 0.4)' : 
                                            item.badgeColor === 'blue' ? 'hsl(207, 45%, 25%, 0.4)' :
                                            item.badgeColor === 'green' ? 'hsl(142, 76%, 36%, 0.4)' :
                                            item.badgeColor === 'red' ? 'hsl(0, 84%, 60%, 0.4)' :
                                            item.badgeColor === 'gray' ? 'hsl(215, 16%, 47%, 0.4)' : undefined
                              }}
                            >
                              {item.badge}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                    )}
                     {type === 'sku' && <TableCell>{item.category}</TableCell>}
                     {type === 'sku' && <TableCell>{item.subCategory}</TableCell>}
                     {type === 'sku' && <TableCell>{item.class}</TableCell>}
                     {type === 'category' && <TableCell className="font-medium">{item.category}</TableCell>}
                     {type === 'subcategory' && <TableCell className="font-medium">{item.subCategory}</TableCell>}
                     {type === 'class' && <TableCell className="font-medium">{item.class}</TableCell>}
                     {type === 'subclass' && <TableCell>{item.subClass || item.class}</TableCell>}
                     <TableCell className="text-right">{renderTrendCell(item.unitsSold, (val) => val.toString())}</TableCell>
                     <TableCell className="text-sm text-right">{item.salesVelocity || "0 units/day"}</TableCell>
                     <TableCell className="text-right">{renderTrendCell(item.revenue, formatCurrency)}</TableCell>
                     <TableCell className="text-right">{renderTrendCell(item.adSpend, formatCurrency)}</TableCell>
                     <TableCell className="text-right">{renderTrendCell(item.roas, (val) => `${val.toFixed(2)}x`)}</TableCell>
                     <TableCell className="text-right">{item.acos ? renderTrendCell(item.acos, formatPercentage) : <span className="text-muted-foreground">-</span>}</TableCell>
                   <TableCell className="text-right">{renderTrendCell(item.tacos, formatPercentage)}</TableCell>
                   <TableCell className="text-sm">{item.issues || "-"}</TableCell>
                   <TableCell className="text-sm text-right">{item.stock || "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between pt-4">
          <div className="text-sm text-muted-foreground">
            {total || sortedData.length} total {type.toUpperCase()}s
          </div>
          
          <Pagination>
            <PaginationContent>
              {/* First page button */}
              <PaginationItem>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(1)}
                  disabled={(externalCurrentPage || currentPage) === 1}
                  className="h-8 w-8 p-0"
                >
                  <ChevronsLeft className="h-3 w-3" />
                </Button>
              </PaginationItem>

              {/* Previous button */}
              <PaginationItem>
                <PaginationPrevious 
                  onClick={() => handlePageChange(Math.max(1, (externalCurrentPage || currentPage) - 1))}
                  className={cn(
                    "h-8 px-2 text-xs",
                    (externalCurrentPage || currentPage) === 1 && "pointer-events-none opacity-50"
                  )}
                />
              </PaginationItem>

              {/* Page numbers */}
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const activePage = externalCurrentPage || currentPage;
                let pageNumber;
                if (totalPages <= 5) {
                  pageNumber = i + 1;
                } else if (activePage <= 3) {
                  pageNumber = i + 1;
                } else if (activePage >= totalPages - 2) {
                  pageNumber = totalPages - 4 + i;
                } else {
                  pageNumber = activePage - 2 + i;
                }
                
                return (
                  <PaginationItem key={pageNumber}>
                    <PaginationLink
                      onClick={() => handlePageChange(pageNumber)}
                      isActive={activePage === pageNumber}
                      className="h-8 w-8 text-xs"
                    >
                      {pageNumber}
                    </PaginationLink>
                  </PaginationItem>
                );
              })}

              {/* Ellipsis if needed */}
              {totalPages > 5 && (externalCurrentPage || currentPage) < totalPages - 2 && (
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
              )}

              {/* Next button */}
              <PaginationItem>
                <PaginationNext 
                  onClick={() => handlePageChange(Math.min(totalPages, (externalCurrentPage || currentPage) + 1))}
                  className={cn(
                    "h-8 px-2 text-xs",
                    (externalCurrentPage || currentPage) === totalPages && "pointer-events-none opacity-50"
                  )}
                />
              </PaginationItem>

              {/* Last page button */}
              <PaginationItem>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(totalPages)}
                  disabled={(externalCurrentPage || currentPage) === totalPages}
                  className="h-8 w-8 p-0"
                >
                  <ChevronsRight className="h-3 w-3" />
                </Button>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </CardContent>
    </Card>
  );
}