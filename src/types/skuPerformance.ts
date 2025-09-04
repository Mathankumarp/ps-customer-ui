// SKU Performance API Response Types
export interface SKUPerformanceMetrics {
  current: number;
  last: number;
  projected: number;
  trend: number; // percentage change
}

export interface SKUPerformanceData {
  sku: string;
  category: string;
  subCategory: string;
  class: string;
  subClass?: string;
  unitsSold: SKUPerformanceMetrics;
  salesVelocity: string; // "X.X units/day"
  revenue: SKUPerformanceMetrics;
  adSpend: SKUPerformanceMetrics;
  roas: SKUPerformanceMetrics;
  acos: SKUPerformanceMetrics;
  tacos: SKUPerformanceMetrics;
  issues?: string;
  stock?: string;
  badge?: string;
  badgeColor?: 'green' | 'blue' | 'orange' | 'red' | 'gray';
  tacos_badge?: string;
  tacos_badge_color?: 'green' | 'blue' | 'orange' | 'red' | 'gray';
}

export interface SKUPerformanceResponse {
  data: SKUPerformanceData[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  isLiveData?: boolean;
}

// Similar structures for other performance types
export interface CategoryPerformanceData {
  sku?: string; // Optional for category tables
  category: string;
  subCategory?: string;
  class?: string;
  subClass?: string;
  unitsSold: SKUPerformanceMetrics;
  salesVelocity: string;
  revenue: SKUPerformanceMetrics;
  adSpend: SKUPerformanceMetrics;
  roas: SKUPerformanceMetrics;
  acos: SKUPerformanceMetrics;
  tacos: SKUPerformanceMetrics;
  issues?: string;
  stock?: string;
  badge?: string;
  badgeColor?: 'green' | 'blue' | 'orange' | 'red' | 'gray';
  tacos_badge?: string;
  tacos_badge_color?: 'green' | 'blue' | 'orange' | 'red' | 'gray';
}

export interface PerformanceFilters {
  search?: string;
  dateRange?: string;
  categories?: string[];
  subCategories?: string[];
  classes?: string[];
}

export interface PerformanceParams {
  page?: number;
  limit?: number;
  search?: string;
  filters?: PerformanceFilters;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}