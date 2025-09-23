export interface InventoryRecommendation {
  id: string;
  sku: string;
  asin: string;
  category: string;
  description: string;
  priority: {'urgencyLevel':string,'urgencyColor':string};
  velocityUnits: {
    last30Days: {
      units: number;
      salesVelocity: number;
    };
    last7Days: {
      units: number;
      salesVelocity: number;
    };
    last1Days:{
      units: number;
      salesVelocity: number;
    }
  };
  inventoryRecommendaton:{
    min:number;
    max:number;
  };
  inventoryStatus: {
    available: number;
    inbound: number;
    toShip:number;
    daysOfSupply:number;
  };
  metrics: {
    adSpend: number;
    adRevenue: number;
  };
  isImplemented: boolean;
  campaignId?: string;
  campaignName?: string;
}

export interface InventoryMetrics {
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

export interface InventoryFilters {
  category: string[];
  priority: string[];
  sku: string[];
}

export interface InventoryFilterOptions {
  categories: string[];
  priorities: string[];
  skus: string[];
}

export interface InventoryData {
  recommendations: InventoryRecommendation[];
  metrics: InventoryMetrics;
  filterOptions: InventoryFilterOptions;
  isLiveData: boolean;
}