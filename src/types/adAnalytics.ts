// Ad Analytics API Response Types
export interface AdAnalyticsMetric {
  title: string;
  value: string;
  current: string;
  last: string;
  change: string;
  changeType: {
    arrow: "up" | "down";
    arrowColor: string;
  };
}

export interface AdAnalyticsData {
  sku: string;
  salesVelocity: string;
  revenue: string;
  unitSold: string; // Add this new field
  adSpend: string;
  acos: string;
  roas: string;
  tacos: string;
  convRate: string;
  impressions: string;
  campaigns: string;
  category?: string;
  subCategory?: string;
  class?: string;
  subClass?: string;
  productType?: string;
  underperformer?: boolean;
}

export interface AdAnalyticsFilters {
  productType?: string;
  category?: string;
  subCategory?: string;
  class?: string;
  subClass?: string;
  sku?: string;
  dateRange?: string;
  search?: string;
  underperformer?: boolean;
}

export interface AdAnalyticsParams {
  page?: number;
  limit?: number;
  search?: string;
  currency_code?: string;
  filters?: AdAnalyticsFilters;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface AdAnalyticsResponse {
  data: AdAnalyticsData[];
  metrics: AdAnalyticsMetric[];
  total: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  isLiveData?: boolean;
  filters?: FilterData[];
  success: boolean;
  message: string;
}

// Filter data structure from backend
export interface FilterData {
  category: string;
  sub_category: string;
  class: string;
  sub_class: string;
  product_type: string;
  sd_sku: string;
}

// Campaign Details Types
export interface CampaignTimeframe {
  timeframe: string;
  unitsSold: number;
  spend: string;
  revenue: string;
  tacos: string;
  tacosColor: 'green' | 'red' | 'orange';
  roas: string;
  roasColor: 'green' | 'red' | 'orange';
}

export interface CampaignAdGroup {
  name: string;
  keywords: string[];
}

export interface CampaignDetails {
  name: string;
  status: 'ENABLED' | 'DISABLED' | 'PAUSED';
  statusLabel: 'SPONSORED_PRODUCTS' | 'SPONSORED_BRANDS' | 'SPONSORED_DISPLAY';
  timeframes: CampaignTimeframe[];
  adGroups: CampaignAdGroup[];
}

export interface CampaignDetailsResponse {
  campaigns: CampaignDetails[];
  isLiveData?: boolean;
}