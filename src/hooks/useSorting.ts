import { useState, useMemo } from 'react';

export type SortDirection = 'asc' | 'desc' | null;

export interface SortConfig {
  key: string;
  direction: SortDirection;
}

export function useSorting<T>(
  data: T[],
  defaultSortKey?: string,
  defaultDirection: SortDirection = 'asc'
) {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: defaultSortKey || '',
    direction: defaultSortKey ? defaultDirection : null
  });

  const sortedData = useMemo(() => {
    if (!sortConfig.key || !sortConfig.direction) {
      return data;
    }

    return [...data].sort((a, b) => {
      const aValue = getNestedValue(a, sortConfig.key);
      const bValue = getNestedValue(b, sortConfig.key);

      // Handle null/undefined values
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return sortConfig.direction === 'asc' ? 1 : -1;
      if (bValue == null) return sortConfig.direction === 'asc' ? -1 : 1;

      const result = compareValues(aValue, bValue);
      return sortConfig.direction === 'asc' ? result : -result;
    });
  }, [data, sortConfig]);

  const handleSort = (key: string) => {
    setSortConfig(prevConfig => {
      if (prevConfig.key === key) {
        // Cycle through: asc -> desc -> null -> asc
        if (prevConfig.direction === 'asc') {
          return { key, direction: 'desc' };
        } else if (prevConfig.direction === 'desc') {
          return { key: '', direction: null };
        } else {
          return { key, direction: 'asc' };
        }
      } else {
        // New column, start with ascending
        return { key, direction: 'asc' };
      }
    });
  };

  return {
    sortedData,
    sortConfig,
    handleSort
  };
}

// Helper function to get nested object values
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => current?.[key], obj);
}

// Enhanced comparison function
function compareValues(a: any, b: any): number {
  // Convert to strings for comparison
  const aStr = String(a).toLowerCase();
  const bStr = String(b).toLowerCase();

  // Try to parse as numbers first
  const aNum = parseNumber(a);
  const bNum = parseNumber(b);

  if (!isNaN(aNum) && !isNaN(bNum)) {
    return aNum - bNum;
  }

  // Try to parse as dates
  const aDate = parseDate(aStr);
  const bDate = parseDate(bStr);

  if (aDate && bDate) {
    return aDate.getTime() - bDate.getTime();
  }

  // Default string comparison
  return aStr.localeCompare(bStr);
}

// Helper function to parse numbers from strings with currency/formatting
function parseNumber(value: any): number {
  if (typeof value === 'number') return value;
  
  const str = String(value);
  // Remove currency symbols, commas, and percentage signs
  const cleaned = str.replace(/[₹$,\s%]/g, '');
  const num = parseFloat(cleaned);
  
  return isNaN(num) ? NaN : num;
}

// Helper function to parse dates
function parseDate(value: string): Date | null {
  // Try common date formats
  const datePatterns = [
    /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
    /^\d{2}\/\d{2}\/\d{4}$/, // MM/DD/YYYY
    /^\d{2}-\d{2}-\d{4}$/, // MM-DD-YYYY
    /^[A-Za-z]+ \d{1,2}, \d{4}$/ // Month DD, YYYY
  ];

  const isValidDate = datePatterns.some(pattern => pattern.test(value));
  
  if (isValidDate) {
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  }
  
  return null;
}