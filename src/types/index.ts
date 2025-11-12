export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface ConnectedApp {
  id: string;
  name: string;
  appType: string;
  region: string;
  sellerId: string;
}

export interface ConnectedAppsData {
  apps: ConnectedApp[];
}

export interface MetricCard {
  title: string;
  value: string;
  change: string;
  changeType: 'increase' | 'decrease';
  trend?: number[];
  target?: string;
  lastMonth?: string;
  twoMonthsAgo?: string;
  threeMonthsAgo?: string;
  projected?: string;

}

export interface ProductPerformance {
  productType: string;
  unitsSold: number;
  unitsTarget: number;
  revenue: number;
  revenueTarget: number;
  tacos: number;
  tacosTarget: number;
  avgUnitPrice: number;
  adCostPerUnit: number;
  badge?: string;
  badgeColor?: 'green' | 'blue' | 'orange' | 'red' | 'gray';
  currentUnits?: number;
  lastUnits?: number;
  twoMonthsAgoUnits?: number;
  threeMonthsAgoUnits?: number;
  currentAdSpend?: string;
  lastAdSpend?: string;
  twoMonthsAgoAdSpend?: string;
  threeMonthsAgoAdSpend?: string;
  currentTacos?: string;
  lastTacos?: string;
  twoMonthsAgoTacos?: string;
  threeMonthsAgoTacos?: string;
  currentRoas?: string;
  lastRoas?: string;
  twoMonthsAgoRoas?: string;
  threeMonthsAgoRoas?: string;
  performanceChange?: string;
}

export interface CategoryPerformance {
  category: string;
  subCategory?: string;
  totalItemsSold: number;
  revenue: number;
  avgUnitPrice: number;
  adSpend: number;
  adCostPerUnit: number;
  roas: number;
  tacos: number;
  badge?: string;
  badgeColor?: 'green' | 'blue' | 'orange' | 'red' | 'gray';
}

export interface Issue {
  type: 'high_tacos' | 'zero_sales' | 'low_roas' | 'declining_sales' | 'spend_without_sales';
  count: number;
  color: 'red' | 'orange' | 'yellow' | 'gray' | 'purple';
}

export interface TacosBucket {
  label: string;
  percentage: number;
  color: 'gray' | 'green' | 'blue' | 'orange' | 'red' | 'darkred';
}

export interface ChartDataPoint {
  date?: string;
  week?: string;
  tacos: number;
  roas: number;
  adSpend?: number;
  unitsSold?: number;
  promotionCost?: number;
}

export interface DashboardChartSeries {
  weekly: ChartDataPoint[];
  daily: ChartDataPoint[];
}

export interface DashboardData {
  metrics: MetricCard[];
  productPerformance: ProductPerformance[];
  categoryPerformance: CategoryPerformance[];
  subCategoryPerformance: CategoryPerformance[];
  classPerformance: CategoryPerformance[];
  issues: Issue[];
  tacosBuckets: TacosBucket[];
  chartData: DashboardChartSeries;
  // Performance data arrays for EnhancedPerformanceTable
  skuPerformance?: any[];
  categoryPerformanceData?: any[];
  subCategoryPerformanceData?: any[];
  classPerformanceData?: any[];
  subClassPerformanceData?: any[];
  // Flag to indicate if data is live or offline
  isLiveData?: boolean;
  // Panel badges
  issue_panel_badge?: string;
  tacos_panel_badge?: string;
}