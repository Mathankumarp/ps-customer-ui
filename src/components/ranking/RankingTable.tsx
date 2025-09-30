import React from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RankingDataItem, DateColumn, SortConfig } from '@/types/ranking';
import { TrendDisplay } from './TrendDisplay';

interface RankingTableProps {
  data: RankingDataItem[];
  dateColumns: DateColumn[];
  dateRange: 'weekly' | 'today' | 'daily';
  loading: boolean;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  sortConfig: SortConfig;
  onSort: (key: string) => void;
  currentPage: number;
  itemsPerPage: number;
}

export const RankingTable: React.FC<RankingTableProps> = ({
  data,
  dateColumns,
  dateRange,
  loading,
  searchTerm,
  onSearchChange,
  sortConfig,
  onSort,
  currentPage,
  itemsPerPage
}) => {
  const filteredData = data.filter(item => 
    item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.asin.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.main_category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sub_category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Apply sorting to filtered data
  const sortedData = [...filteredData].sort((a, b) => {
    const { key, direction } = sortConfig;
    
    // If direction is 'default', don't sort (return 0 to maintain original order)
    if (direction === 'default') {
      return 0;
    }
    
    // Handle different data types
    let aValue = a[key as keyof RankingDataItem];
    let bValue = b[key as keyof RankingDataItem];
    
    // Convert to comparable values
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return direction === 'asc' ? aValue - bValue : bValue - aValue;
    }
    
    // Handle string values (convert to lowercase for case-insensitive sorting)
    const aStr = String(aValue || '').toLowerCase();
    const bStr = String(bValue || '').toLowerCase();
    
    if (direction === 'asc') {
      return aStr.localeCompare(bStr);
    } else {
      return bStr.localeCompare(aStr);
    }
  });

  // Apply pagination to sorted data
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = sortedData.slice(startIndex, endIndex);

  const getSortIcon = (key: string) => {
    if (sortConfig.key !== key || sortConfig.direction === 'default') {
      return <ArrowUpDown className="h-4 w-4" />;
    }
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="h-4 w-4" />
      : <ArrowDown className="h-4 w-4" />;
  };

  const formatRankValue = (value: number | string | undefined): string => {
    if (value === null || value === undefined || value === '') {
      return '-';
    }
    return typeof value === 'number' ? value.toString() : value;
  };

  const getRankingColumns = () => {
    if (dateRange === 'weekly') {
      return [
        'main_category_rank_current_week',
        'main_category_rank_last_week',
        'main_category_rank_2_weeks_ago',
        'main_category_rank_3_weeks_ago'
      ];
    } else if (dateRange === 'today') {
      return [
        'main_category_rank_today',
        'main_category_rank_yesterday',
        'main_category_rank_2_days_ago',
        'main_category_rank_3_days_ago',
        'main_category_rank_4_days_ago',
        'main_category_rank_5_days_ago',
        'main_category_rank_6_days_ago'
      ];
    } else { // daily mode
      return [
        'main_category_rank_selected_date',
        'main_category_rank_1_day_ago',
        'main_category_rank_2_days_ago',
        'main_category_rank_3_days_ago',
        'main_category_rank_4_days_ago',
        'main_category_rank_5_days_ago',
        'main_category_rank_6_days_ago'
      ];
    }
  };

  const getSubCategoryRankingColumns = () => {
    if (dateRange === 'weekly') {
      return [
        'sub_category_rank_current_week',
        'sub_category_rank_last_week',
        'sub_category_rank_2_weeks_ago',
        'sub_category_rank_3_weeks_ago'
      ];
    } else if (dateRange === 'today') {
      return [
        'sub_category_rank_today',
        'sub_category_rank_yesterday',
        'sub_category_rank_2_days_ago',
        'sub_category_rank_3_days_ago',
        'sub_category_rank_4_days_ago',
        'sub_category_rank_5_days_ago',
        'sub_category_rank_6_days_ago'
      ];
    } else { // daily mode
      return [
        'sub_category_rank_selected_date',
        'sub_category_rank_1_day_ago',
        'sub_category_rank_2_days_ago',
        'sub_category_rank_3_days_ago',
        'sub_category_rank_4_days_ago',
        'sub_category_rank_5_days_ago',
        'sub_category_rank_6_days_ago'
      ];
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {/* Search and Controls Skeleton */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="h-10 w-64 bg-muted/50 rounded animate-pulse"></div>
            <div className="h-5 w-32 bg-muted/30 rounded animate-pulse"></div>
          </div>
        </div>

        {/* Loading Table */}
        <div className="border rounded-lg overflow-hidden">
          {/* Table Header Skeleton */}
          <div className="bg-muted/30 p-4">
            <div className="h-6 w-full bg-muted/50 rounded animate-pulse"></div>
          </div>
          
          {/* Loading Content */}
          <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-muted/30 border-t-primary rounded-full animate-spin"></div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold text-foreground">Loading Ranking...</h3>
              <p className="text-sm text-muted-foreground">Fetching product ranking data</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Controls */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Input
            placeholder="Search SKU, ASIN, or categories..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-64"
          />
          <span className="text-sm text-gray-500">
            {filteredData.length} of {data.length} products
          </span>
        </div>
      </div>

      {/* Table */}
      <div 
        className="border rounded-lg overflow-x-auto custom-scrollbar"
      >
        <Table className="min-w-full">
          <TableHeader>
            <TableRow className="bg-background">
              <TableHead className="sticky left-0 bg-background z-20 py-4 border-r border-border/50">
                <Button
                  variant="ghost"
                  onClick={() => onSort('sku')}
                  className="h-auto p-0 font-semibold focus:ring-0 focus:ring-offset-0 hover:bg-transparent hover:text-current text-foreground/80 dark:text-[#f2f2f2]"
                >
                  SKU {getSortIcon('sku')}
                </Button>
              </TableHead>
              <TableHead className="py-4">
                <Button
                  variant="ghost"
                  onClick={() => onSort('asin')}
                  className="h-auto p-0 font-semibold focus:ring-0 focus:ring-offset-0 hover:bg-transparent hover:text-current text-foreground/80 dark:text-[#f2f2f2]"
                >
                  ASIN {getSortIcon('asin')}
                </Button>
              </TableHead>
              <TableHead className="min-w-[200px] w-[200px] py-4">
                <Button
                  variant="ghost"
                  onClick={() => onSort('sub_category')}
                  className="h-auto p-0 font-semibold focus:ring-0 focus:ring-offset-0 hover:bg-transparent hover:text-current text-foreground/80 dark:text-[#f2f2f2]"
                >
                  Sub Category {getSortIcon('sub_category')}
                </Button>
              </TableHead>
              
              {/* Sub Category Ranking Columns */}
              {dateColumns.map((column, index) => {
                const columnKey = getSubCategoryRankingColumns()[index];
                return (
                  <TableHead key={`sub-${index}`} className="text-center min-w-[120px] py-4">
                    <Button
                      variant="ghost"
                      onClick={() => onSort(columnKey)}
                      className="h-auto p-0 w-full focus:ring-0 focus:ring-offset-0 hover:bg-transparent hover:text-current text-foreground/80 dark:text-[#f2f2f2]"
                    >
                        <div className="space-y-1">
                           <div className="text-sm font-semibold text-foreground/80 dark:text-[#f2f2f2]">Sub</div>
                           <div className="text-sm font-semibold flex items-center justify-center gap-1 text-foreground/80 dark:text-[#f2f2f2]">
                              Category {getSortIcon(columnKey)}
                            </div>
                           <div className="text-sm font-semibold text-foreground/80 dark:text-[#f2f2f2]">Rank</div>
                           <div className="text-xs text-muted-foreground dark:text-[#d1d5db]">{column.label}</div>
                          {(() => {
                            const displayParts = column.display.split(', ');
                            const dayPart = displayParts[0];
                            const datePart = displayParts.length > 1 ? displayParts[1] : null;
                            return (
                              <>
                                 <div className="text-xs text-muted-foreground/70 dark:text-[#9ca3af]">{dayPart}{datePart ? ',' : ''}</div>
                                 {datePart && <div className="text-xs text-muted-foreground/70 dark:text-[#9ca3af]">{datePart}</div>}
                              </>
                            );
                          })()}
                        </div>
                    </Button>
                  </TableHead>
                );
              })}
              
              <TableHead className="min-w-[200px] w-[200px] py-4">
                <Button
                  variant="ghost"
                  onClick={() => onSort('main_category')}
                  className="h-auto p-0 font-semibold focus:ring-0 focus:ring-offset-0 hover:bg-transparent hover:text-current text-foreground/80 dark:text-[#f2f2f2]"
                >
                  Main Category {getSortIcon('main_category')}
                </Button>
              </TableHead>
              
              {/* Main Category Ranking Columns */}
              {dateColumns.map((column, index) => {
                const columnKey = getRankingColumns()[index];
                return (
                  <TableHead key={`main-${index}`} className="text-center min-w-[120px] py-4">
                    <Button
                      variant="ghost"
                      onClick={() => onSort(columnKey)}
                      className="h-auto p-0 w-full focus:ring-0 focus:ring-offset-0 hover:bg-transparent hover:text-current text-foreground/80 dark:text-[#f2f2f2]"
                    >
                        <div className="space-y-1">
                           <div className="text-sm font-semibold text-foreground/80 dark:text-[#f2f2f2]">Main</div>
                           <div className="text-sm font-semibold flex items-center justify-center gap-1 text-foreground/80 dark:text-[#f2f2f2]">
                              Category {getSortIcon(columnKey)}
                            </div>
                           <div className="text-sm font-semibold text-foreground/80 dark:text-[#f2f2f2]">Rank</div>
                           <div className="text-xs text-muted-foreground dark:text-[#d1d5db]">{column.label}</div>
                          {(() => {
                            const displayParts = column.display.split(', ');
                            const dayPart = displayParts[0];
                            const datePart = displayParts.length > 1 ? displayParts[1] : null;
                            return (
                              <>
                                 <div className="text-xs text-muted-foreground/70 dark:text-[#9ca3af]">{dayPart}{datePart ? ',' : ''}</div>
                                 {datePart && <div className="text-xs text-muted-foreground/70 dark:text-[#9ca3af]">{datePart}</div>}
                              </>
                            );
                          })()}
                        </div>
                    </Button>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6 + dateColumns.length * 2} className="text-center py-8 text-gray-500">
                  No ranking data found
                </TableCell>
              </TableRow>
            ) : (
              paginatedData.map((item, index) => (
                <TableRow key={`${item.sku}-${item.asin}-${index}`}>
                  <TableCell className="sticky left-0 bg-background font-medium whitespace-nowrap border-r border-border/50 z-20">
                    {item.sku}
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {item.asin}
                  </TableCell>
                  <TableCell className="min-w-[200px] w-[200px]">
                    <TrendDisplay
                      categoryName={item.sub_category}
                      trendArrow={item.sub_cat_trend_arrow}
                      trendValue={item.sub_cat_trend_value}
                    />
                  </TableCell>
                  
                  {/* Sub Category Ranking Values */}
                  {getSubCategoryRankingColumns().map((column, colIndex) => (
                    <TableCell key={`sub-val-${colIndex}`} className="text-center">
                      {formatRankValue(item[column as keyof RankingDataItem])}
                    </TableCell>
                  ))}
                  
                  <TableCell className="min-w-[200px] w-[200px]">
                    <TrendDisplay
                      categoryName={item.main_category}
                      trendArrow={item.main_cat_trend_arrow}
                      trendValue={item.main_cat_trend_value}
                    />
                  </TableCell>
                  
                  {/* Main Category Ranking Values */}
                  {getRankingColumns().map((column, colIndex) => (
                    <TableCell key={`main-val-${colIndex}`} className="text-center">
                      {formatRankValue(item[column as keyof RankingDataItem])}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
