import React from 'react';
import { Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FloatingActionButtonProps {
  onClick: () => void;
  className?: string;
  hasActiveFilters?: boolean;
}

export function FloatingActionButton({ onClick, className, hasActiveFilters = false }: FloatingActionButtonProps) {
  return (
    <div className={cn("fixed z-50", className)}>
      <Button
        onClick={onClick}
        size="lg"
        className={cn(
          "h-14 w-14 rounded-full shadow-2xl transition-all duration-300 hover:scale-110",
          "bg-profit-yellow/70 hover:bg-profit-yellow/90 text-[#1A2B3C]",
          "border-2 border-profit-yellow/20 hover:border-profit-yellow/40",
          hasActiveFilters && "ring-2 ring-profit-yellow/40 ring-offset-2 ring-offset-background"
        )}
        title="View Active Filters"
      >
        <Filter className="h-6 w-6" />
        {hasActiveFilters && (
          <div className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse" />
        )}
      </Button>
    </div>
  );
} 