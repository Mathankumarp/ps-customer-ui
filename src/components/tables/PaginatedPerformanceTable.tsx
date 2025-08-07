import { useState } from "react";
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
                    <TableHead>Units Sold</TableHead>
                    <TableHead>Units Target</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Revenue Target</TableHead>
                    <TableHead>TACOS</TableHead>
                    <TableHead>TACOS Target</TableHead>
                    <TableHead>Avg Unit Price</TableHead>
                    <TableHead>Ad Cost/Unit</TableHead>
                  </>
                ) : (
                  <>
                    <TableHead>{type === 'category' ? 'Category' : type === 'subcategory' ? 'Sub Category' : type === 'class' ? 'Class' : type === 'subclass' ? 'Sub Class' : 'SKU'}</TableHead>
                    <TableHead>Items Sold</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Avg Price</TableHead>
                    <TableHead>Ad Spend</TableHead>
                    <TableHead>Ad Cost/Unit</TableHead>
                    <TableHead>ROAS</TableHead>
                    <TableHead>TACOS</TableHead>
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
                      <TableCell>{formatNumber(item.unitsSold)}</TableCell>
                      <TableCell>{formatNumber(item.unitsTarget)}</TableCell>
                      <TableCell>{formatCurrency(item.revenue)}</TableCell>
                      <TableCell>{formatCurrency(item.revenueTarget)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {formatPercentage(item.tacos)}
                          {item.badge && (
                            <Badge className={getBadgeVariant(item.badgeColor || 'gray')}>
                              {item.badge}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{formatPercentage(item.tacosTarget)}</TableCell>
                      <TableCell>{formatCurrency(item.avgUnitPrice)}</TableCell>
                      <TableCell>{formatCurrency(item.adCostPerUnit)}</TableCell>
                    </>
                  ) : (
                    // Category Performance
                    <>
                      <TableCell className="font-medium">
                        {item.category}
                        {item.subCategory && <div className="text-sm text-muted-foreground">{item.subCategory}</div>}
                      </TableCell>
                      <TableCell>{formatNumber(item.totalItemsSold)}</TableCell>
                      <TableCell>{formatCurrency(item.revenue)}</TableCell>
                      <TableCell>{formatCurrency(item.avgUnitPrice)}</TableCell>
                      <TableCell>{formatCurrency(item.adSpend)}</TableCell>
                      <TableCell>{formatCurrency(item.adCostPerUnit)}</TableCell>
                      <TableCell>{item.roas.toFixed(2)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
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