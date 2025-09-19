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
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock data - replace with real API calls
    return {
      recommendations: [
        {
          id: 'camp-1',
          date: '2024-01-15',
          sku: 'SKU-001',
          asin: 'B07XYZ123',
          campaignName: 'Holiday Sale Campaign',
          campaignId: 'CAMP-12345',
          recommendation: 'Increase bid by 15% for top keywords',
          priority: 'High',
          adSpend: {
            last7Days: 1250.00,
            adRevenue: 3750.00
          },
          metrics: {
            acos: 33.3,
            tacos: 28.5,
            roas: 3.0
          },
          campaignMetrics: {
            impressions: 25000,
            clicks: 750,
            conversions: 125,
            ctr: 3.0
          },
          isImplemented: false
        },
        {
          id: 'camp-2',
          date: '2024-01-15',
          sku: 'SKU-002',
          asin: 'B07ABC456',
          campaignName: 'Brand Defense Campaign',
          campaignId: 'CAMP-67890',
          recommendation: 'Add negative keywords to reduce wasteful spend',
          priority: 'Medium',
          adSpend: {
            last7Days: 850.00,
            adRevenue: 2125.00
          },
          metrics: {
            acos: 40.0,
            tacos: 35.2,
            roas: 2.5
          },
          campaignMetrics: {
            impressions: 18000,
            clicks: 540,
            conversions: 85,
            ctr: 3.0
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
};

// Promotion Recommendations API
export const promotionRecommendationsApi = {
  async getPromotionRecommendations(filters?: RecommendationFilters): Promise<PromotionRecommendationData> {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return {
      recommendations: [
        {
          id: 'promo-1',
          date: '2024-01-15',
          sku: 'SKU-001',
          asin: 'B07XYZ123',
          recommendation: 'Run 20% off promotion to clear excess inventory',
          priority: 'High',
          salesRevenue: {
            last30Days: { sales: 450, revenue: 13500.00 },
            last7Days: { sales: 120, revenue: 3600.00 }
          },
          promotionSales: {
            last30Days: { sales: 85, revenue: 2040.00 },
            last7Days: { sales: 25, revenue: 600.00 }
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
          priority: 'Medium',
          salesRevenue: {
            last30Days: { sales: 320, revenue: 9600.00 },
            last7Days: { sales: 85, revenue: 2550.00 }
          },
          promotionSales: {
            last30Days: { sales: 45, revenue: 1080.00 },
            last7Days: { sales: 12, revenue: 288.00 }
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
};

// Pricing Recommendations API - Updated to use real backend API
export const pricingRecommendationsApi = {
  async getPricingRecommendations(filters?: RecommendationFilters
): Promise<PricingRecommendationData> {
    try {      
      // Build query parameters for filters
      const queryParams = new URLSearchParams({ action_type: 'Pricing_Recommendations' });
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
      
      // Check if we should use mock data as fallback
      if (shouldUseMockData(error)) {
        console.warn('Live API unavailable');
        
        // Return mock data as fallback
      //   return {
      //     recommendations: [
      //       {
      //         id: 'price-1',
      //         date: '2024-01-15',
      //         sku: 'SKU-001',
      //         asin: 'B07XYZ123',
      //         recommendation: 'Increase price by $2.50 based on competitor analysis',
      //         priority: 'High',
      //         salesRevenue: {
      //           last30Days: { sales: 380, revenue: 11400.00 },
      //           last7Days: { sales: 95, revenue: 2850.00 }
      //         },
      //         promotionSales: {
      //           last30Days: { sales: 65, revenue: 1560.00 },
      //           last7Days: { sales: 18, revenue: 432.00 }
      //         },
      //         inventoryStatus: {
      //           inbound: 150,
      //           available: 120,
      //           daysOfSupply: 35
      //         },
      //         isImplemented: false
      //       },
      //       {
      //         id: 'price-2',
      //         date: '2024-01-15',
      //         sku: 'SKU-002',
      //         asin: 'B07ABC456',
      //         recommendation: 'Lower price by $1.00 to match competitor pricing',
      //         priority: 'Medium',
      //         salesRevenue: {
      //           last30Days: { sales: 280, revenue: 8400.00 },
      //           last7Days: { sales: 70, revenue: 2100.00 }
      //         },
      //         promotionSales: {
      //           last30Days: { sales: 35, revenue: 840.00 },
      //           last7Days: { sales: 10, revenue: 240.00 }
      //         },
      //         inventoryStatus: {
      //           inbound: 80,
      //           available: 60,
      //           daysOfSupply: 25
      //         },
      //         isImplemented: true
      //       }
      //     ],
      //     metrics: {
      //       totalRecommendations: { value: 15, change: 7 },
      //       viewed: { value: 12, change: 4 },
      //       highPriority: { value: 3, change: 1 }
      //     },
      //     filterOptions: {
      //       categories: ['Electronics', 'Home & Garden', 'Sports'],
      //       priorities: ['High', 'Medium', 'Low'],
      //       skus: ['SKU-001', 'SKU-002', 'SKU-003', 'SKU-004']
      //     },
      //     isLiveData: false
      //   };
      }
      
      // If it's a different type of error, re-throw it
      throw error;
    }
  },

  async markAsImplemented(recommendationId: string): Promise<void> {
    try {
      await retryRequest(() => 
        api.post(`/api/pricing_recommendation/${recommendationId}/implement`, {
          action_type: 'Pricing_Recommendations',
          implemented: true
        })
      );
    } catch (error) {
      console.error('Failed to mark pricing recommendation as implemented:', error);
      throw error;
    }
  } 
};
