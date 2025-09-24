// Order Analytics API Response Types

export interface OrderMetrics {
  grossSales: {
    value: string;
    change: string;
    trend: 'up' | 'down';
  };
  revenue: {
    value: string;
    change: string;
    trend: 'up' | 'down';
  };
  orders: {
    value: string;
    change: string;
    trend: 'up' | 'down';
  };
  unitsSold: {
    value: string;
    change: string;
    trend: 'up' | 'down';
  };
  avgUnitPrice: {
    value: string;
    change: string;
    trend: 'up' | 'down';
  };
}

export interface ChartDataPoint {
  name: string;
  value: number;
}

export interface TimeSeriesDataPoint {
  date: string;
  value: number;
}

export interface HourlyDataPoint {
  hour: string;
  value: number;
}

export interface WeeklyDataPoint {
  day: string;
  value: number;
}

export interface OrderDetail {
  date: string;
  grossSales: string;
  revenue: string;
  promotionCost: string;
  orders: number;
  quantity: number;
  avgUnitPrice: string;
  adCost: string;
  adRevenue: string;
  roas: string;
  acos: string;
  tacos: string;
  impressions: string;
  clicks: number;
}

export interface Order5DaysResponse {
  metrics: OrderMetrics;
  categoryData: ChartDataPoint[];
  subCategoryData: ChartDataPoint[];
  hourlyData: HourlyDataPoint[];
  weeklyData: WeeklyDataPoint[];
  orderDetails: OrderDetail[];
  isLiveData?: boolean;
}

// Order Summary Types
export interface OrderSummaryMetrics {
  revenue: {
    value: string;
    change: string;
    trend: 'up' | 'down';
  };
  orders: {
    value: string;
    change: string;
    trend: 'up' | 'down';
  };
  unitsSold: {
    value: string;
    change: string;
    trend: 'up' | 'down';
  };
  promotionCost: {
    value: string;
    change: string;
    trend: 'up' | 'down';
  };
  avgUnitPrice: {
    value: string;
    change: string;
    trend: 'up' | 'down';
  };
}

export interface MonthlyTrendDataPoint {
  month: string;
  value: number;
}

export interface OrderSummaryBySKU {
  sku: string;
  salesChannel: string;
  revenue: string;
  orders: number;
  unitsSold: number;
  promotionCost: string;
  avgUnitPrice: string;
  category: string;
  subCategory: string;
  class: string;
  promotion: string;
}

export interface OrderSummaryResponse {
  summaryMetrics: OrderSummaryMetrics;
  monthlyTrendData: MonthlyTrendDataPoint[];
  categoryData: ChartDataPoint[];
  classData: ChartDataPoint[];
  topSKUsData: ChartDataPoint[];
  promotionImpactData: ChartDataPoint[];
  orderSummaryBySKU: OrderSummaryBySKU[];
  isLiveData?: boolean;
}

export interface OrderAnalyticsFilters {
  dateRange?: string;
  category?: string;
  subCategory?: string;
  class?: string;
  salesChannel?: string;
  sku?: string;
}

export interface OrderAnalyticsParams {
  page?: number;
  limit?: number;
  filters?: OrderAnalyticsFilters;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}