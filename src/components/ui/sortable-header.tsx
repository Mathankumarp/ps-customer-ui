import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SortDirection } from '@/hooks/useSorting';

interface SortableHeaderProps {
  children: React.ReactNode;
  sortKey: string;
  currentSortKey: string;
  sortDirection: SortDirection;
  onSort: (key: string) => void;
  className?: string;
}

export function SortableHeader({
  children,
  sortKey,
  currentSortKey,
  sortDirection,
  onSort,
  className
}: SortableHeaderProps) {
  const isActive = currentSortKey === sortKey;

  const getSortIcon = () => {
    if (!isActive) {
      return <ChevronsUpDown className="h-3 w-3 text-muted-foreground/50 flex-shrink-0" />;
    }

    if (sortDirection === 'asc') {
      return <ChevronUp className="h-3 w-3 text-primary flex-shrink-0" />;
    } else if (sortDirection === 'desc') {
      return <ChevronDown className="h-3 w-3 text-primary flex-shrink-0" />;
    }

    return <ChevronsUpDown className="h-3 w-3 text-muted-foreground/50 flex-shrink-0" />;
  };

  // Determine if this is a right-aligned column
  const isRightAligned = className?.includes('text-right');
  
  return (
    <th
      className={cn(
        "h-12 px-4 align-middle font-medium text-muted-foreground cursor-pointer hover:bg-muted/50 transition-colors select-none group [&:has([role=checkbox])]:pr-0",
        isRightAligned ? "text-right" : "text-left",
        isActive && "bg-muted/30",
        className
      )}
      onClick={() => onSort(sortKey)}
    >
      <div className={cn(
        "flex items-center gap-2",
        isRightAligned ? "justify-end" : "justify-between"
      )}>
        <span className={cn(
          "transition-colors",
          isActive && "text-foreground font-semibold"
        )}>
          {children}
        </span>
        <div className="opacity-60 group-hover:opacity-100 transition-opacity w-3 flex justify-center">
          {getSortIcon()}
        </div>
      </div>
    </th>
  );
}