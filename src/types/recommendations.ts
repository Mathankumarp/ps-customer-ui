// Campaign Recommendations Types
export interface CampaignRecommendation {
  id: string;
  sku: string;
  asin: string;
  recommendation: string;
  priority:{'urgencyLevel':string,'urgencyColor':string};
  campaigns:{
    campaignName:string;
    campaignId:string;
    adGroup:string;
  }; 
  adspendRevenue: {
    adspend: number;
    adRevenue: number;
    unitsSoldAd:number;
    overAllUnits:number;
  };
  days30Metrics: {
    acos: number;
    tacos: number;
    roas: number;
  };
  inventoryStatus: {
    velocity: number;
    available: number;
    daysOfSupply: number;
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
  promotionSales: {
    last30Days: {
      units: number;
      revenue: number;
    };
    last7Days: {
      units: number;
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
    last1Day: {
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