// Campaign Recommendations Types
export interface CampaignRecommendation {
  id: string;
  date: string;
  sku: string;
  asin: string;
  campaignName: string;
  campaignId: string;
  recommendation: string;
  priority: 'High' | 'Medium' | 'Low';
  adSpend: {
    last7Days: number;
    adRevenue: number;
  };
  metrics: {
    acos: number;
    tacos: number;
    roas: number;
  };
  campaignMetrics: {
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
  };
  isImplemented: boolean;
}

// Promotion Recommendations Types
export interface PromotionRecommendation {
  id: string;
  date: string;
  sku: string;
  asin: string;
  recommendation: string;
  priority: 'High' | 'Medium' | 'Low';
  salesRevenue: {
    last30Days: {
      sales: number;
      revenue: number;
    };
    last7Days: {
      sales: number;
      revenue: number;
    };
  };
  promotionSales: {
    last30Days: {
      sales: number;
      revenue: number;
    };
    last7Days: {
      sales: number;
      revenue: number;
    };
  };
  inventoryStatus: {
    inbound: number;
    available: number;
    daysOfSupply: number;
  };
  isImplemented: boolean;
}

// Pricing Recommendations Types
export interface PricingRecommendation {
  id: string;
  sku: string;
  asin: string;
  recommendation: string;
  priority:{'urgencyLevel':string,'urgencyColor':string} ;
  unitsRevenue: {
    last30Days: {
      units: number;
      revenue: number;
    };
    last7Days: {
      units: number;
      revenue: number;
    };
  };
  ranking:string;
  inbound: {
    'inboundQuantity': number;
    'inboundWorking':number;
    'inboundShipped':number;
    'inboundReceived':number;
  };
  inventoryStatus: {
    available: number;
    daysOfSupply: number;
  }
  isImplemented: boolean;
}

// Common Types
export interface RecommendationMetrics {
  totalRecommendations: {
    value: number;
    change: number;
  };
  viewed: {
    value: number;
    change: number;
  };
  highPriority: {
    value: number;
    change: number;
  };
}

export interface RecommendationFilters {
  category: string[];
  priority: string[];
  sku: string[];
}

export interface RecommendationFilterOptions {
  categories: string[];
  priorities: string[];
  skus: string[];
}

// Data response interfaces
export interface CampaignRecommendationData {
  recommendations: CampaignRecommendation[];
  metrics: RecommendationMetrics;
  filterOptions: RecommendationFilterOptions;
  isLiveData: boolean;
}

export interface PromotionRecommendationData {
  recommendations: PromotionRecommendation[];
  metrics: RecommendationMetrics;
  filterOptions: RecommendationFilterOptions;
  isLiveData: boolean;
}

export interface PricingRecommendationData {
  recommendations: PricingRecommendation[];
  metrics: RecommendationMetrics;
  filterOptions: RecommendationFilterOptions;
  isLiveData: boolean;
}