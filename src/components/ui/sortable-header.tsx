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
      return <ChevronsUpDown className="h-3 w-3 text-muted-foreground/50" />;
    }

    if (sortDirection === 'asc') {
      return <ChevronUp className="h-3 w-3 text-primary" />;
    } else if (sortDirection === 'desc') {
      return <ChevronDown className="h-3 w-3 text-primary" />;
    }

    return <ChevronsUpDown className="h-3 w-3 text-muted-foreground/50" />;
  };

  return (
    <th
      className={cn(
        "px-4 py-3 text-left text-sm font-medium text-muted-foreground cursor-pointer hover:bg-muted/50 transition-colors select-none group",
        isActive && "bg-muted/30",
        className
      )}
      onClick={() => onSort(sortKey)}
    >
      <div className="flex items-center gap-2 justify-between">
        <span className={cn(
          "transition-colors",
          isActive && "text-foreground font-semibold"
        )}>
          {children}
        </span>
        <div className="opacity-60 group-hover:opacity-100 transition-opacity">
          {getSortIcon()}
        </div>
      </div>
    </th>
  );
}