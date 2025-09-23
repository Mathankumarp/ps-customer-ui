import { 
  CampaignRecommendationData, 
  PromotionRecommendationData, 
  PricingRecommendationData,
  RecommendationFilters 
} from '@/types/recommendations';
import api from '@/lib/api';

// Utility function to check if we should use mock data
const shouldUseMockData = (error: any): boolean => {
  return !error.response || 
         error.code === 'ECONNREFUSED' || 
         error.code === 'ENOTFOUND' ||
         error.code === 'ETIMEDOUT' ||
         error.response?.status >= 500;
};

// Utility function for retry logic
const retryRequest = async (fn: () => Promise<any>, retries: number = 2): Promise<any> => {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0) {
      console.warn(`API request failed, retrying... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return retryRequest(fn, retries - 1);
    }
    throw error;
  }
};

// Campaign Recommendations API
export const campaignRecommendationsApi = {
  async getCampaignRecommendations(filters?: RecommendationFilters): Promise<CampaignRecommendationData> {
    try {
      // Build query parameters for filters
      const queryParams = new URLSearchParams({ action_type: 'Campaigns' });
      if (filters?.category && filters.category.length > 0) {
        queryParams.append('category', filters.category.join(','));
      }
      if (filters?.priority && filters.priority.length > 0) {
        queryParams.append('priority', filters.priority.join(','));
      }
      if (filters?.sku && filters.sku.length > 0) {
        queryParams.append('sku', filters.sku.join(','));
      }

      // Call the real backend API
      const response = await retryRequest(() => 
        api.get(`/api/campaign_recommendation?${queryParams.toString()}`)
      );
      
      const { data } = response.data;
      return {
        recommendations: data.recommendations,
        metrics: data.metrics,
        filterOptions: data.filterOptions,
        isLiveData: true,
      };
      
    } catch (error) {
      console.warn('Failed to fetch campaign recommendations from API, using mock data:', error);
      
      // Return mock data when API fails
      return {
        recommendations: [
          {
            id: 'camp-1',
            sku: 'SKU-001',
            asin: 'B07XYZ123',
            recommendation: 'Increase bid by 15% for top keywords',
            priority: { urgencyLevel: 'High', urgencyColor: '#ef4444' },
            campaigns: {
              campaignName: 'Holiday Sale Campaign',
              campaignId: 'CAMP-12345',
              adGroup: 'AdGroup-001'
            },
            adspendRevenue: {
              adspend: 1250.00,
              adRevenue: 3750.00,
              unitsSoldAd: 150,
              overAllUnits: 450
            },
            days7Metrics: {
              acos: 33.3,
              tacos: 28.5,
              roas: 3.0
            },
            inventoryStatus: {
              velocity: 25,
              available: 200,
              daysOfSupply: 8
            },
            isImplemented: false
          },
          {
            id: 'camp-2',
            sku: 'SKU-002',
            asin: 'B07ABC456',
            recommendation: 'Add negative keywords to reduce wasteful spend',
            priority: { urgencyLevel: 'Medium', urgencyColor: '#f59e0b' },
            campaigns: {
              campaignName: 'Brand Defense Campaign',
              campaignId: 'CAMP-67890',
              adGroup: 'AdGroup-002'
            },
            adspendRevenue: {
              adspend: 850.00,
              adRevenue: 2125.00,
              unitsSoldAd: 85,
              overAllUnits: 320
            },
            days7Metrics: {
              acos: 40.0,
              tacos: 35.2,
              roas: 2.5
            },
            inventoryStatus: {
              velocity: 18,
              available: 150,
              daysOfSupply: 8
            },
            isImplemented: true
          }
        ],
        metrics: {
          totalRecommendations: { value: 24, change: 12 },
          viewed: { value: 18, change: 8 },
          highPriority: { value: 6, change: 3 }
        },
        filterOptions: {
          categories: ['Electronics', 'Home & Garden', 'Sports'],
          priorities: ['High', 'Medium', 'Low'],
          skus: ['SKU-001', 'SKU-002', 'SKU-003', 'SKU-004']
        },
        isLiveData: false
      };
    }
  },

  async markAsImplemented(recommendationId: string, currentStatus: boolean): Promise<void> {
    try {
      await retryRequest(() => 
        api.post(`/api/campaign_recommendation/${recommendationId}/implement`, {
          action_type: 'Campaign_Recommendations',
          implemented: !currentStatus
        })
      );
    } catch (error) {
      console.error('Failed to mark campaign recommendation as implemented:', error);
      throw error;
    }
  }
};

// Promotion Recommendations API
export const promotionRecommendationsApi = {
  async getPromotionRecommendations(filters?: RecommendationFilters): Promise<PromotionRecommendationData> {
    try {
      // Build query parameters for filters
      const queryParams = new URLSearchParams({ action_type: 'Promotion_Recommendations' });
      if (filters?.category && filters.category.length > 0) {
        queryParams.append('category', filters.category.join(','));
      }
      if (filters?.priority && filters.priority.length > 0) {
        queryParams.append('priority', filters.priority.join(','));
      }
      if (filters?.sku && filters.sku.length > 0) {
        queryParams.append('sku', filters.sku.join(','));
      }

      // Call the real backend API
      const response = await retryRequest(() => 
        api.get(`/api/promotion_recommendation?${queryParams.toString()}`)
      );
      
      const { data } = response.data;
      return {
        recommendations: data.recommendations,
        metrics: data.metrics,
        filterOptions: data.filterOptions,
        isLiveData: true,
      };
      
    } catch (error) {
      console.warn('Failed to fetch promotion recommendations from API, using mock data:', error);
      
      // Return mock data when API fails
      return {
        recommendations: [
          {
            id: 'promo-1',
            date: '2024-01-15',
            sku: 'SKU-001',
            asin: 'B07XYZ123',
            recommendation: 'Run 20% off promotion to clear excess inventory',
            priority: { urgencyLevel: 'High', urgencyColor: '#ef4444' },
            unitsRevenue: {
              last30Days: { units: 450, revenue: 13500.00 },
              last7Days: { units: 120, revenue: 3600.00 }
            },
            promotionSales: {
              last30Days: { units: 85, revenue: 2040.00 },
              last7Days: { units: 25, revenue: 600.00 }
            },
            inventoryStatus: {
              inbound: 200,
              available: 150,
              daysOfSupply: 45
            },
            isImplemented: false
          },
          {
            id: 'promo-2',
            date: '2024-01-15',
            sku: 'SKU-002',
            asin: 'B07ABC456',
            recommendation: 'Create lightning deal for weekend traffic boost',
            priority: { urgencyLevel: 'Medium', urgencyColor: '#f59e0b' },
            unitsRevenue: {
              last30Days: { units: 320, revenue: 9600.00 },
              last7Days: { units: 85, revenue: 2550.00 }
            },
            promotionSales: {
              last30Days: { units: 45, revenue: 1080.00 },
              last7Days: { units: 12, revenue: 288.00 }
            },
            inventoryStatus: {
              inbound: 100,
              available: 75,
              daysOfSupply: 28
            },
            isImplemented: false
          }
        ],
        metrics: {
          totalRecommendations: { value: 18, change: 5 },
          viewed: { value: 14, change: 3 },
          highPriority: { value: 4, change: 2 }
        },
        filterOptions: {
          categories: ['Electronics', 'Home & Garden', 'Sports'],
          priorities: ['High', 'Medium', 'Low'],
          skus: ['SKU-001', 'SKU-002', 'SKU-003', 'SKU-004']
        },
        isLiveData: false
      };
    }
  },

  async markAsImplemented(recommendationId: string): Promise<void> {
    try {
      await retryRequest(() => 
        api.post(`/api/promotion_recommendation/${recommendationId}/implement`, {
          action_type: 'Promotion_Recommendations',
          implemented: true
        })
      );
    } catch (error) {
      console.error('Failed to mark promotion recommendation as implemented:', error);
      throw error;
    }
  }
};

// Pricing Recommendations API - Updated to use real backend API
export const pricingRecommendationsApi = {
  async getPricingRecommendations(filters?: RecommendationFilters): Promise<PricingRecommendationData> {
    try {      
      // Build query parameters for filters
      const queryParams = new URLSearchParams({ action_type: 'Pricing' });
      if (filters?.category && filters.category.length > 0) {
        queryParams.append('category', filters.category.join(','));
      }
      if (filters?.priority && filters.priority.length > 0) {
        queryParams.append('priority', filters.priority.join(','));
      }
      if (filters?.sku && filters.sku.length > 0) {
        queryParams.append('sku', filters.sku.join(','));
      }

      // Call the real backend API
      const response = await retryRequest(() => 
        api.get(`/api/pricing_recommendation?${queryParams.toString()}`)
      );
      
      const { data } = response.data;
      // Return the response data with isLiveData flag
      return {
        recommendations: data.recommendations,
        metrics: data.metrics,
        filterOptions: data.filterOptions,
        isLiveData: true,
      };
      
    } catch (error) {
      console.error('Failed to fetch pricing recommendations from API:', error);
      throw error;
    }
  },

  async markAsImplemented(recommendationId: string, currentStatus: boolean): Promise<void> {
    try {
      await retryRequest(() => 
        api.post(`/api/pricing_recommendation/${recommendationId}/implement`, {
          action_type: 'Pricing',
          implemented: !currentStatus
        })
      );
    } catch (error) {
      console.error('Failed to mark pricing recommendation as implemented:', error);
      throw error;
    }
  } 
};
