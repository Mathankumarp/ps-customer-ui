export interface InventoryRecommendation {
  id: string;
  date: string;
  sku: string;
  asin: string;
  productName: string;
  category: string;
  actionType: 'Restock' | 'Reduce' | 'Monitor' | 'Discontinue';
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  last7Days: {
    units: number;
    revenue: number;
  };
  inventoryStatus: {
    current: number;
    available: number;
    inbound: number;
  };
  agedStock: {
    days: number;
    percentage: number;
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