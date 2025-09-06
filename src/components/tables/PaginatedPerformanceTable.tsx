import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { DateRangeFilter } from "@/components/filters/DateRangeFilter";
import { ProductPerformance, CategoryPerformance } from "@/types";
import { formatCurrency, formatNumber, formatPercentage, getBadgeVariant } from "@/lib/utils";

interface PaginatedPerformanceTableProps {
  data: ProductPerformance[] | CategoryPerformance[];
  type: 'product' | 'category' | 'subcategory' | 'class' | 'subclass' | 'sku';
  title: string;
  showDateFilter?: boolean;
}

export function PaginatedPerformanceTable({ 
  data, 
  type, 
  title, 
  showDateFilter = false 
}: PaginatedPerformanceTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPeriod, setSelectedPeriod] = useState<'Month' | 'Week' | 'Day'>('Month');
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  // Reset current page to 1 when data changes (when switching between different tables or clearing filters)
  useEffect(() => {
    setCurrentPage(1);
  }, [data]);

  const itemsPerPage = 10;
  const totalPages = Math.ceil(data.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = data.slice(startIndex, endIndex);

  const handleDateRangeChange = (start: Date, end: Date) => {
    setStartDate(start);
    setEndDate(end);
    // Here you would typically filter the data based on the date range
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <PaginationItem key={i}>
          <PaginationLink
            onClick={() => setCurrentPage(i)}
            isActive={currentPage === i}
            className="cursor-pointer"
          >
            {i}
          </PaginationLink>
        </PaginationItem>
      );
    }

    return (
      <Pagination className="mt-4">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
            />
          </PaginationItem>
          {pages}
          <PaginationItem>
            <PaginationNext
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    );
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>{title}</CardTitle>
        {showDateFilter && (
          <DateRangeFilter
            selectedPeriod={selectedPeriod}
            onPeriodChange={setSelectedPeriod}
            startDate={startDate}
            endDate={endDate}
            onDateRangeChange={handleDateRangeChange}
          />
        )}
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                {type === 'product' ? (
                    <>
                      <TableHead>Product Type</TableHead>
                      <TableHead className="text-right">Units Sold</TableHead>
                      <TableHead className="text-right">Units Target</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">Revenue Target</TableHead>
                      <TableHead className="text-right">TACOS</TableHead>
                      <TableHead className="text-right">TACOS Target</TableHead>
                      <TableHead className="text-right">Avg Unit Price</TableHead>
                      <TableHead className="text-right">Ad Cost/Unit</TableHead>
                    </>
                ) : (
                  <>
                    <TableHead>{type === 'category' ? 'Category' : type === 'subcategory' ? 'Sub Category' : type === 'class' ? 'Class' : type === 'subclass' ? 'Sub Class' : 'SKU'}</TableHead>
                    <TableHead className="text-right">Items Sold</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Avg Price</TableHead>
                    <TableHead className="text-right">Ad Spend</TableHead>
                    <TableHead className="text-right">Ad Cost/Unit</TableHead>
                    <TableHead className="text-right">ROAS</TableHead>
                    <TableHead className="text-right">TACOS</TableHead>
                  </>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentData.map((item, index) => (
                <TableRow key={index}>
                  {'unitsSold' in item ? (
                    // Product Performance
                    <>
                      <TableCell className="font-medium">{item.productType}</TableCell>
                      <TableCell className="text-right">{formatNumber(item.unitsSold)}</TableCell>
                      <TableCell className="text-right">{formatNumber(item.unitsTarget)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.revenue)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.revenueTarget)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {formatPercentage(item.tacos)}
                          {item.badge && (
                            <Badge className={getBadgeVariant(item.badgeColor || 'gray')}>
                              {item.badge}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{formatPercentage(item.tacosTarget)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.avgUnitPrice)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.adCostPerUnit)}</TableCell>
                    </>
                  ) : (
                    // Category Performance
                    <>
                      <TableCell className="font-medium">
                        {item.category}
                        {item.subCategory && <div className="text-sm text-muted-foreground">{item.subCategory}</div>}
                      </TableCell>
                      <TableCell className="text-right">{formatNumber(item.totalItemsSold)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.revenue)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.avgUnitPrice)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.adSpend)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.adCostPerUnit)}</TableCell>
                      <TableCell className="text-right">{item.roas.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {formatPercentage(item.tacos)}
                          {item.badge && (
                            <Badge className={getBadgeVariant(item.badgeColor || 'gray')}>
                              {item.badge}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                    </>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">
            Showing {startIndex + 1}-{Math.min(endIndex, data.length)} of {data.length} items
          </p>
          {renderPagination()}
        </div>
      </CardContent>
    </Card>
  );
}